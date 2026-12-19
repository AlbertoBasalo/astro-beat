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

fn windows_powershell() -> Command {
    let shell = std::path::PathBuf::from(std::env::var_os("SystemRoot").unwrap_or_default())
        .join(r"System32\WindowsPowerShell\v1.0\powershell.exe");
    let mut command = Command::new(shell);
    // Windows PowerShell debe resolver sus módulos aunque la aplicación se abra desde pwsh 7.
    command
        .env_remove("PSModulePath")
        .creation_flags(0x08000000)
        .args(["-NoProfile", "-NonInteractive", "-Command"]);
    command
}

fn prepare(version: String) -> std::io::Result<()> {
    let exe = std::env::current_exe()?;
    if exe.file_name().and_then(|n| n.to_str()) != Some("astro-beat.exe") {
        return Err(std::io::Error::other("Nombre de ejecutable inesperado"));
    }
    let mut child = windows_powershell()
        .arg(include_str!("../../scripts/update.ps1"))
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
    fn i0002_windows_hash_module() {
        let output = windows_powershell()
            .arg("(Get-FileHash -LiteralPath Cargo.toml -Algorithm SHA256 -ErrorAction Stop).Hash")
            .output()
            .unwrap();
        assert!(output.status.success());
        assert_eq!(String::from_utf8_lossy(&output.stdout).trim().len(), 64);
    }

    #[test]
    fn channels() {
        assert!(allowed("1.0.0-beta.2", "1.0.0-beta.10"));
        assert!(allowed("1.0.0-beta.2", "1.0.0"));
        for invalid in ["1.0.0", "0.1.0", "2.0.0-beta.1", "2.0.0+build", "invalid"] {
            assert!(!allowed("1.0.0", invalid));
        }
    }
}
