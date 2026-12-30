use serde::Serialize;

/// Result of the `platform_info` command. OS-specific code lives only in the
/// platform modules and must not change appearance.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlatformInfo {
    pub os: String,
    pub webview2_version: Option<String>,
    pub data_dir: String,
}

#[cfg(target_os = "windows")]
mod windows;

#[cfg(not(target_os = "windows"))]
mod stub;

#[cfg(target_os = "windows")]
pub use windows::platform_info;

#[cfg(not(target_os = "windows"))]
pub use stub::platform_info;
