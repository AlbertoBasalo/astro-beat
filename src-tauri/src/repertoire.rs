use serde_json::{json, Value};
use std::{
    fs,
    io::{self, Write},
    path::{Path, PathBuf},
    sync::Mutex,
};

static ROOTS: Mutex<Vec<PathBuf>> = Mutex::new(Vec::new());
fn local() -> io::Result<PathBuf> {
    Ok(std::env::current_exe()?.with_file_name("carpeta.json"))
}

fn invalid() -> io::Error {
    io::Error::other("Ruta no permitida")
}

fn safe(path: &Path) -> io::Result<()> {
    let meta = match fs::symlink_metadata(path) {
        Ok(m) => m,
        Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(()),
        Err(e) => return Err(e),
    };
    if meta.is_symlink() {
        return Err(invalid());
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        let flags = meta.file_attributes();
        if flags & 0x00441000 != 0 {
            return Err(io::Error::other("Pendiente de sincronización"));
        }
        if flags & 0x400 != 0
            && (fs::read_link(path).is_ok()
                || path.canonicalize()?
                    != path
                        .parent()
                        .ok_or_else(invalid)?
                        .canonicalize()?
                        .join(path.file_name().ok_or_else(invalid)?))
        {
            return Err(invalid());
        }
    }
    Ok(())
}

fn resolve(root: &Path, rel: &str) -> io::Result<PathBuf> {
    let mut path = root.to_owned();
    safe(root)?;
    if rel.is_empty() {
        return Ok(path);
    }
    let parts: Vec<_> = rel.split('/').collect();
    let midi = rel.to_ascii_lowercase().ends_with(".mid");
    match parts.as_slice() {
        ["repertorio.json"]
        | ["temas"]
        | ["temas", _]
        | ["temas", _, "tema.json" | "originales" | "versiones"] => (),
        [_] | ["temas", _, _] | ["temas", _, "originales" | "versiones", _] if midi => (),
        _ => return Err(invalid()),
    }
    for part in parts {
        if part.is_empty()
            || part.ends_with(['.', ' '])
            || part.contains(['\\', ':', '\0'])
            || matches!(
                part.split('.').next().unwrap().to_uppercase().as_str(),
                "CON" | "NUL" | "PRN" | "AUX" | "CONIN$" | "CONOUT$"
            )
            || (part.split('.').next().unwrap().len() == 4
                && part.as_bytes()[3].is_ascii_digit()
                && ["COM", "LPT"]
                    .iter()
                    .any(|s| part.to_uppercase().starts_with(s)))
        {
            return Err(invalid());
        }
        path.push(part);
        safe(&path)?;
    }
    Ok(path)
}

fn publish(path: &Path, bytes: &[u8], expected: Option<&str>) -> io::Result<()> {
    let tmp = path.with_extension(format!("{}.tmp", std::process::id()));
    let mut file = fs::File::create_new(&tmp)?;
    let result = (|| {
        file.write_all(bytes)?;
        file.sync_all()?;
        drop(file);
        if fs::read(&tmp)? != bytes {
            return Err(io::Error::other("Copia incorrecta"));
        }
        if let Some(old) = expected {
            if fs::read(path)? != old.as_bytes() {
                return Err(io::Error::other("Conflicto externo"));
            }
        } else if path.try_exists()? {
            return Err(io::Error::other("Conflicto externo"));
        }
        fs::rename(&tmp, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(tmp);
    }
    result
}

fn run(
    op: &str,
    root: &str,
    rel: &str,
    data: Vec<u8>,
    expected: Option<String>,
) -> io::Result<Value> {
    if matches!(op, "pick" | "restore") {
        let path = if op == "pick" {
            let Some(p) = rfd::FileDialog::new().pick_folder() else {
                return Ok(Value::Null);
            };
            p
        } else {
            let p = local()?;
            if !p.try_exists()? {
                return Ok(Value::Null);
            }
            serde_json::from_slice::<PathBuf>(&fs::read(p)?)?
        };
        if !path.is_absolute() {
            return Err(invalid());
        }
        ROOTS.lock().unwrap().push(path.clone());
        return Ok(json!(path));
    }
    let roots = ROOTS.lock().unwrap();
    let base = Path::new(root);
    if !roots.iter().any(|p| p == base) {
        return Err(invalid());
    }
    let path = resolve(base, rel)?;
    let midi = rel.to_ascii_lowercase().ends_with(".mid");
    let doc = rel == "repertorio.json" || rel.ends_with("/tema.json");
    match op {
        "activate" => {
            let p = local()?;
            let old = if p.try_exists()? {
                Some(fs::read_to_string(&p)?)
            } else {
                None
            };
            publish(&p, &serde_json::to_vec(base)?, old.as_deref())?;
        }
        "show" => {
            std::process::Command::new("explorer.exe")
                .arg(base)
                .spawn()?;
        }
        "list" => {
            let mut names = vec![];
            for entry in fs::read_dir(path)? {
                let entry = entry?;
                names.push(json!([
                    entry.file_name().to_string_lossy(),
                    entry.file_type()?.is_dir()
                ]));
            }
            return Ok(json!(names));
        }
        "mkdir" if !doc && !midi => fs::create_dir(path)?,
        "read" if doc => return Ok(json!(fs::read_to_string(path)?)),
        "midi" if midi => return Ok(json!(fs::read(path)?)),
        "write" if doc => {
            serde_json::from_slice::<Value>(&data)?;
            publish(&path, &data, expected.as_deref())?;
        }
        "copy" if midi => publish(&path, &data, None)?,
        "remove" if midi && rel.split('/').count() == 4 => fs::remove_file(path)?,
        "archive" if rel.ends_with("/tema.json") && rel.split('/').count() == 3 => {
            if fs::read(&path)? != expected.ok_or_else(invalid)?.as_bytes() {
                return Err(io::Error::other("Conflicto externo"));
            }
            let folder = path.parent().ok_or_else(invalid)?;
            let trash = base.join("retirados");
            safe(&trash)?;
            if !trash.try_exists()? {
                fs::create_dir(&trash)?
            }
            let dest = trash.join(folder.file_name().ok_or_else(invalid)?);
            if dest.try_exists()? {
                return Err(invalid());
            }
            fs::rename(folder, dest)?;
        }
        "export" => {
            let Some(dest) = rfd::FileDialog::new()
                .add_filter("MIDI", &["mid"])
                .set_file_name("mezcla.mid")
                .save_file()
            else {
                return Ok(json!(false));
            };
            if !dest
                .extension()
                .is_some_and(|x| x.eq_ignore_ascii_case("mid"))
                || dest
                    .parent()
                    .ok_or_else(invalid)?
                    .canonicalize()?
                    .starts_with(base.canonicalize()?)
            {
                return Err(invalid());
            }
            safe(&dest)?;
            publish(&dest, &data, None)?;
            return Ok(json!(true));
        }
        _ => return Err(invalid()),
    }
    Ok(Value::Null)
}

#[tauri::command]
pub async fn repertoire(
    op: String,
    root: String,
    rel: String,
    data: Vec<u8>,
    expected: Option<String>,
) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        run(&op, &root, &rel, data, expected).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[test]
fn sc0063_paths() {
    for rel in [
        "../x.mid",
        "temas/../tema.json",
        "temas/a/originales/..\\x.mid",
        "temas/a/versiones/C:x.mid",
        "temas/a/originales/NUL.mid",
    ] {
        assert!(resolve(&std::env::temp_dir(), rel).is_err())
    }
}

#[test]
fn sc0061_publish_checks_previous_bytes() -> io::Result<()> {
    let dir = std::env::temp_dir().join(format!("astro-cas-{}", std::process::id()));
    fs::create_dir(&dir)?;
    let path = dir.join("tema.json");
    publish(&path, b"{}", None)?;
    publish(&path, b"[]", Some("{}"))?;
    assert!(publish(&path, b"{}", Some("{}")).is_err());
    assert!(publish(&path, b"{}", None).is_err());
    assert_eq!(fs::read(&path)?, b"[]");
    fs::remove_file(path)?;
    fs::remove_dir(dir)
}
