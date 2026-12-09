// توقيع محلي (ad-hoc) لنسخة الماك عشان تشتغل على أجهزة Apple Silicon
const { execSync } = require('child_process');
const path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'darwin') return;
  if (ctx.appOutDir.endsWith('-temp')) return; // نوقّع النسخة النهائية (universal) بس
  const app = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app');
  execSync(`codesign --force --deep --sign - "${app}"`, { stdio: 'inherit' });
};
