// What Chrome has of the File System Access API beyond the DOM types.
type FileSystemAccess = { readonly mode: 'read' | 'readwrite' };

// Only an interface adds to one that is there.
// oxlint-disable-next-line typescript/consistent-type-definitions
interface FileSystemHandle {
  queryPermission(access: FileSystemAccess): Promise<PermissionState>;
  requestPermission(access: FileSystemAccess): Promise<PermissionState>;
}

declare function showDirectoryPicker(options?: {
  readonly id?: string;
}): Promise<FileSystemDirectoryHandle>;
