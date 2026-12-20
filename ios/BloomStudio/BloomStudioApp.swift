import SwiftUI

@main
struct BloomStudioApp: App {
    var body: some Scene {
        WindowGroup {
            StudioView()
                .ignoresSafeArea()
                .background(Color("Cream").ignoresSafeArea())
                .persistentSystemOverlays(.hidden)
        }
    }
}
