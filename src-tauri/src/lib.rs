mod updates;

// El WebView no puede leer esta fuente por CORS. Solo admitir URL del catálogo incluido.
#[tauri::command]
async fn download_midi(url: String) -> Result<tauri::ipc::Response, String> {
    let catalog: serde_json::Value =
        serde_json::from_str(include_str!("../../repertorio.json")).map_err(|e| e.to_string())?;
    if !url.starts_with("https://www.midi-karaoke.info/")
        || !catalog["temas"]
            .as_array()
            .is_some_and(|songs| songs.iter().any(|song| song["url"] == url))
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
            download_midi,
            updates::updates_enabled,
            updates::install_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
