import { SettingsMenu } from "./_components/settings-menu";
import PlaybackPage from "./playback/page";

export default function Page() {
    return (
        <>
            <div className="md:hidden">
                <SettingsMenu />
            </div>
            <div className="max-md:hidden">
                <PlaybackPage />
            </div>
        </>
    );
}
