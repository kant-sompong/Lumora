use tauri::Manager;
use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE, KEY_READ};
use winreg::RegKey;

use super::PlatformInfo;

const WEBVIEW2_CLIENT_ID: &str = "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";

fn webview2_version() -> Option<String> {
    let machine_path =
        format!(r"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{WEBVIEW2_CLIENT_ID}");
    let user_path = format!(r"Software\Microsoft\EdgeUpdate\Clients\{WEBVIEW2_CLIENT_ID}");
    let candidates = [
        (HKEY_LOCAL_MACHINE, machine_path.as_str()),
        (HKEY_CURRENT_USER, user_path.as_str()),
    ];
    for (root, path) in candidates {
        if let Ok(key) = RegKey::predef(root).open_subkey_with_flags(path, KEY_READ) {
            if let Ok(version) = key.get_value::<String, _>("pv") {
                if !version.is_empty() {
                    return Some(version);
                }
            }
        }
    }
    None
}

pub fn platform_info(app: tauri::AppHandle) -> Result<PlatformInfo, String> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map(|path| path.display().to_string())
        .map_err(|error| error.to_string())?;
    Ok(PlatformInfo {
        os: "windows".to_string(),
        webview2_version: webview2_version(),
        data_dir,
    })
}
