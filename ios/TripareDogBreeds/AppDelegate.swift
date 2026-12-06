import SDWebImage
import UIKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    configureImageCache()
    return true
  }

  // FastImage uses SDWebImage, which has no disk limit by default.
  private func configureImageCache() {
    let megabyte: UInt = 1024 * 1024
    let config = SDImageCache.shared.config
    config.maxDiskSize = 150 * megabyte
    config.maxMemoryCost = 60 * megabyte
    config.maxDiskAge = 60 * 60 * 24 * 30
  }
}
