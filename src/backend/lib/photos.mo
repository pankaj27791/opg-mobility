// lib/photos.mo
// Photo URLs are stored directly on test records as [Text].
// Actual file upload is handled by the object-storage extension on the frontend.
// This module is a placeholder — no server-side upload logic needed.

module {
  /// No-op: photo URLs are provided by the frontend after upload via object-storage.
  /// Kept for potential future server-side photo processing.
  public func validatePhotoUrls(urls : [Text]) : Bool {
    ignore urls;
    true;
  };
};
