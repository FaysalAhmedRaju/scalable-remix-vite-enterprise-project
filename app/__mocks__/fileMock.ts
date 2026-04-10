/**
 * fileMock.ts
 *
 * Jest cannot import binary assets (images, fonts) or plain CSS.
 * This stub replaces them with an empty string so tests don't crash.
 * CSS Modules are handled separately by identity-obj-proxy (see jest.config.ts).
 */
export default "";
