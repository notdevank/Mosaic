# Maintainer: Devank <devank@mosaic.local>
pkgname=mosaic
pkgver=1.0.0
pkgrel=1
pkgdesc="Personal Life Operating System & Productivity Suite with Local SQLite Database"
arch=('x86_64')
url="https://github.com/notdevank/Mosaic"
license=('MIT')
depends=('webkit2gtk-4.1' 'gtk3' 'sqlite' 'openssl')
makedepends=('cargo' 'nodejs' 'npm')

build() {
  cd "$startdir"
  npm run build:web
  npx tauri build --bundles deb
}

package() {
  install -Dm755 "$startdir/src-tauri/target/release/mosaic" "$pkgdir/usr/bin/mosaic"
  install -Dm644 "$startdir/mosaic.desktop" "$pkgdir/usr/share/applications/mosaic.desktop"
  install -Dm644 "$startdir/public/icon.png" "$pkgdir/usr/share/pixmaps/mosaic.png"
}
