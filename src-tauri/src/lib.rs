mod repertoire;
mod updates;

#[tauri::command]
fn portable_catalog() -> Result<Option<String>, String> {
    let path = std::env::current_exe()
        .map_err(|e| e.to_string())?
        .with_file_name("repertorio.json");
    let new = path.with_file_name("catalogo.json");
    let path = if new.try_exists().map_err(|e| e.to_string())? {
        new
    } else {
        path
    };
    match std::fs::read_to_string(path) {
        Ok(text) => Ok(Some(text)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

fn allows_midi(url: &str, text: &str) -> bool {
    let Some(id) = url
        .strip_prefix("https://www.midi-karaoke.info/")
        .and_then(|path| path.strip_suffix(".mid"))
    else {
        return false;
    };
    if id.len() != 8 || !id.bytes().all(|b| b.is_ascii_hexdigit()) {
        return false;
    }
    serde_json::from_str::<serde_json::Value>(text.trim_start_matches('\u{feff}'))
        .ok()
        .is_some_and(|catalog| {
            catalog["temas"]
                .as_array()
                .is_some_and(|songs| songs.iter().any(|song| song["url"] == url))
        })
}

#[test]
fn s0023_r1_only_listed_karaoke_files() {
    let url = "https://www.midi-karaoke.info/12345678.mid";
    let text = format!(r#"{{"temas":[{{"url":"{url}"}}]}}"#);
    assert!(allows_midi(url, &text));
    assert!(!allows_midi(url, "{}"));
    let bad = text.replace("12345678", "../12345678");
    assert!(!allows_midi(&url.replace("12345678", "../12345678"), &bad));
}

// El WebView no puede leer esta fuente por CORS.
#[tauri::command]
async fn download_midi(url: String) -> Result<tauri::ipc::Response, String> {
    if !allows_midi(&url, include_str!("../../repertorio.json"))
        && !portable_catalog()?.is_some_and(|text| allows_midi(&url, &text))
    {
        return Err("Fuente desconocida".into());
    }
    let client = reqwest::Client::builder()
        .user_agent(concat!("Astro-beat/", env!("CARGO_PKG_VERSION")))
        .timeout(std::time::Duration::from_secs(20))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(|e| e.to_string())?;
    let response = client
        .get(url)
        .send()
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|e| e.to_string())?;
    let bytes = response.bytes().await.map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(bytes.to_vec()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            repertoire::repertoire,
            download_midi,
            portable_catalog,
            updates::updates_enabled,
            updates::install_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
