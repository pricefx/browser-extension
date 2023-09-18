import { Storage } from "@plasmohq/storage"

import useTheme from "@/features/use-theme"
import { Container } from "@/pages/options"
import CommandMenu from "@/pages/options/dev-tools/command-menu"
import Gitgrep from "@/pages/options/dev-tools/gitgrep"
import NavBar from "@/pages/options/dev-tools/nav-bar"
import RelatedDataloads from "@/pages/options/dev-tools/related-dataloads";
import PrettyJsonLogs from "@/pages/options/dev-tools/pretty-json-logs";

const syncStorage = new Storage({
    area: "sync"
})
const DevTools = () => {
    const [theme] = useTheme()

    return (
        <>
            <Container>
                <div className="flex justify-center">
                    <div className={"w-full space-y-4"}>
                        <p className={"py-4 text-base font-semibold"}>
                            These settings are intended for Pricefx developers.
                        </p>
                        <Gitgrep theme={theme} syncStorage={syncStorage} />
                        <CommandMenu theme={theme} syncStorage={syncStorage} />
                        <NavBar syncStorage={syncStorage} />
                        <RelatedDataloads syncStorage={syncStorage} />
                        <PrettyJsonLogs syncStorage={syncStorage} />
                    </div>
                </div>
            </Container>
        </>
    )
}

export default DevTools
