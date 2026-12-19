use semver::Version;
use std::io::{BufRead, BufReader};
use std::os::windows::process::CommandExt;
use std::process::{Command, Stdio};

const KEY: &str = include_str!("../update-public.xml");

#[tauri::command]
pub fn updates_enabled() -> bool {
    !cfg!(debug_assertions)
        && cfg!(target_arch = "x86_64")
        && (KEY.trim() == "<!-- SHA256 -->" || KEY.trim().starts_with("<RSAKeyValue>"))
}

fn allowed(current: &str, target: &str) -> bool {
    let (Ok(from), Ok(to)) = (Version::parse(current), Version::parse(target)) else {
        return false;
    };
    let beta = to.pre.as_str().strip_prefix("beta.");
    to > from
        && to.build.is_empty()
        && (to.pre.is_empty()
            || (from.pre.as_str().starts_with("beta.")
                && beta.is_some_and(|n| n.parse::<u64>().is_ok())))
}

#[tauri::command]
pub async fn install_update(app: tauri::AppHandle, version: String) -> Result<(), ()> {
    if !updates_enabled() || !allowed(env!("CARGO_PKG_VERSION"), &version) {
        return Err(());
    }
    tauri::async_runtime::spawn_blocking(move || prepare(version))
        .await
        .map_err(|_| ())?
        .map_err(|_| ())?;
    app.exit(0);
    Ok(())
}

fn prepare(version: String) -> std::io::Result<()> {
    let exe = std::env::current_exe()?;
    if exe.file_name().and_then(|n| n.to_str()) != Some("astro-beat.exe") {
        return Err(std::io::Error::other("Nombre de ejecutable inesperado"));
    }
    let shell = std::path::PathBuf::from(std::env::var_os("SystemRoot").unwrap_or_default())
        .join(r"System32\WindowsPowerShell\v1.0\powershell.exe");
    let mut child = Command::new(shell)
        .creation_flags(0x08000000) // CREATE_NO_WINDOW
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            include_str!("../../scripts/update.ps1"),
        ])
        .env("ASTRO_PUBLIC", KEY.trim())
        .env("ASTRO_TARGET", version)
        .env("ASTRO_PARENT", std::process::id().to_string())
        .env("ASTRO_EXE", exe)
        .stdout(Stdio::piped())
        .spawn()?;
    let mut line = String::new();
    BufReader::new(child.stdout.take().unwrap()).read_line(&mut line)?;
    if line.trim() == "READY" {
        return Ok(());
    }
    let _ = child.wait();
    Err(std::io::Error::other(
        "No se pudo preparar la actualización",
    ))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn channels() {
        assert!(allowed("1.0.0-beta.2", "1.0.0-beta.10"));
        assert!(allowed("1.0.0-beta.2", "1.0.0"));
        for invalid in ["1.0.0", "0.1.0", "2.0.0-beta.1", "2.0.0+build", "invalid"] {
            assert!(!allowed("1.0.0", invalid));
        }
    }
}
