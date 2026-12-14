# Install CS Mastery on iPhone using Xcode

This is a native Capacitor iOS container with the existing React application bundled as local assets. It is not a separate SwiftUI implementation, a remote website wrapper, or a signed IPA. The native Xcode project is generated on your Mac from the pinned Capacitor CLI. The website remains at /cs-mastery/ with BrowserRouter and the existing service worker; the iOS build uses root-relative assets, HashRouter and no PWA registration. No server.url, live-reload server, LAN judge exposure, CloudKit entitlement or paid backend.

## First installation

1. Install Xcode 26+ on a compatible Mac, open it once and install its iOS platform support. Install Node 24 (minimum Node 22.12). Check xcodebuild -version and node -v. If command-line tools point elsewhere, select the installed Xcode in Xcode Settings > Locations.
2. Clone the repo (or pull the branch after merge).
3. At the repository root run `bash scripts/ios.sh`. It installs root dependencies from the existing lockfile, installs separate native dependencies, builds dist-ios, creates native/ios/App/App.xcodeproj using Swift Package Manager if absent, syncs assets/plugins, and opens Xcode. First setup needs internet. Native package lock is generated locally; the separate native dependencies are not yet fully lockfile-reproducible across machines.
4. In Xcode select the App project, App target, Signing & Capabilities. Enable Automatically manage signing, choose your Apple Account's Personal Team or paid developer team. The default bundle identifier com.aaina.csmastery can be changed if unavailable; keep your chosen identifier stable to preserve the app's data container.
5. Connect your unlocked iPhone by USB, trust the Mac if prompted, select the phone in the destination menu. Enable Developer Mode in Settings > Privacy & Security when prompted, reboot and confirm. Press Run (Cmd+R). Follow any trust prompts. The device's iOS version must be supported by your Xcode. The web build targets Safari 17+, so use iOS 17 or later.
6. Open CS Mastery from the iPhone home screen. Personal Team provisioning expires after seven days; rerun the same project from Xcode to renew. App Store/TestFlight distribution requires paid membership and separate distribution setup.

## Using it

- All bundled lessons, visual simulations, local coding drafts, recall and written interview workflows work without fetching the website. External links and optional AI services still need their own connectivity. Java execution remains the existing loopback-only Mac Docker judge; the phone cannot execute it.
- In Device setup choose a study time and tap Schedule / update reminder. iOS asks for notification permission. The single daily notification uses a stable ID; changing the time requires tapping Schedule / update. Cancel removes that scheduled reminder. Focus/permissions affect delivery; confirm on a real device.
- To sync syllabus completions and jade coins, use Syllabus → Sync Mac and iPhone and enter the same private pairing code as on your Mac. You can also merge a shared file in iCloud Drive or Files. Safari and the installed app have different localStorage containers. Export a JSON backup from Safari or Mac before switching. Save to Files/AirDrop, open the installed app > Device setup > Inspect backup file, select nonconflicting entries, and explicitly review conflicts. Native Share progress writes a temporary cache file and opens the iOS share sheet. Local storage may be cleared on uninstall; export often. The automatic syllabus connection uses the encrypted relay, while other data uses these backups.
- On initial generation the script reuses the existing web icon if the expected universal AppIcon template is present. Otherwise the default Capacitor icon remains; customize AppIcon in Xcode Assets if desired. No App Store privacy declaration or distribution signing has been completed. Before App Store submission, include the required Filesystem privacy manifest (FileTimestamp reason C617.1) in the App target and audit all required-reason APIs.

## Updating

Run git pull, then bash scripts/ios.sh again. It rebuilds local web assets and syncs plugins into the existing Xcode project without deleting it. Run from Xcode on your iPhone with the same bundle ID and team; do not uninstall just to update. Back up first. If you change signing or customize native files, preserve those changes locally; the generated native/ios directory is gitignored. The website deploys separately.

## Validation

The iOS GitHub Actions job type-checks the native plugin bridge, generates the project and builds an unsigned simulator target; an Xcode project artifact is uploaded if that build succeeds. The artifact is not an installable IPA; prefer generating on your Mac so native package dependencies are present. Signed device installation, notification delivery, offline use, and backup share/import require real-device verification. Test: launch in airplane mode, solve an attempt, close and reopen, schedule a notification a few minutes ahead, share a backup to Files and import it, run a second problem, confirm external links don't replace local app. Linux authoring environment cannot run Xcode or install packages due DNS restrictions. Do not treat CI as device testing.

References: https://capacitorjs.com/docs/ios ; https://capacitorjs.com/docs/getting-started/environment-setup ; https://developer.apple.com/help/account/basics/about-your-developer-account/ .
