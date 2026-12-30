use tauri::Manager;

use super::PlatformInfo;

/// Platform boundary for non-Windows targets. It reports generic OS facts and
/// has no OS-specific appearance.
pub fn platform_info(app: tauri::AppHandle) -> Result<PlatformInfo, String> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map(|path| path.display().to_string())
        .map_err(|error| error.to_string())?;
    Ok(PlatformInfo {
        os: std::env::consts::OS.to_string(),
        webview2_version: None,
        data_dir,
    })
}
