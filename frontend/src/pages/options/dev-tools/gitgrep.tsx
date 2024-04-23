import { useStorage } from "@plasmohq/storage/dist/hook"
import { clsx } from "clsx"
import gitgrepExampleLight from "data-base64:/assets/dev-tools-gitgrep-example-light.png"
import gitgrepExample from "data-base64:/assets/dev-tools-gitgrep-example.png"
import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import Code from "@/features/Code"
import { GITGREP_SUFFIX } from "@/lib/defaults"
import { StorageKey } from "@/storage/keys"

const Gitgrep = ({ syncStorage, theme }) => {
    const [gitgrepEnabled, setGitgrepEnabled] = useStorage({
        key: StorageKey.PrefGitgrepEnabled,
        instance: syncStorage
    })
    const [gitgrepSuffix, setGitgrepSuffix] = useStorage(
        {
            key: StorageKey.PrefGitgrepSuffix,
            instance: syncStorage
        },
        (v) => v ?? GITGREP_SUFFIX
    )
    return (
        <div>
            <div className="pbx-flex pbx-justify-center">
                <div
                    className={clsx(
                        "hover:pbx-border-foreground pbx-w-full pbx-max-w-xl pbx-cursor-pointer pbx-space-y-8 pbx-rounded-md pbx-border pbx-p-4 pbx-transition-transform pbx-duration-500",
                        gitgrepEnabled ? "pbx-border-primary pbx-max-h-screen" : "pbx-border-slate-500 pbx-max-h-[26rem]"
                    )}
                    onClick={() => setGitgrepEnabled((x) => !x)}>
                    <div className={"pbx-mt-2 pbx-grid pbx-grid-cols-2 pbx-gap-4 pbx-space-x-4"}>
                        <div className="pbx-w-72 pbx-space-y-1 ">
                            <p className="pbx-text-base pbx-font-semibold pbx-leading-none">{"GitGrep Code search"}</p>
                            <p className={"pbx-text-sm pbx-text-muted-foreground"}>
                                {"Search for code within pricefx repositories."}
                            </p>
                            <p className={"pbx-text-sm pbx-text-muted-foreground"}>{"*Requires a Pricefx gitlab account"}</p>
                        </div>
                        <div className={"pbx-flex pbx-justify-end"}>
                            <Switch checked={gitgrepEnabled} onCheckedChange={setGitgrepEnabled} />
                        </div>
                    </div>
                    <Collapsible>
                        <CollapsibleTrigger onClick={(e) => e.stopPropagation()}>
                            <div className="pbx-flex pbx-items-center pbx-justify-between">
                                <Button variant="ghost" className="pbx-p-2">
                                    <div className="pbx-text-sm pbx-font-semibold">Example</div>
                                    <ChevronsUpDown className="icon-sm pbx-ml-2" />
                                    <span className="pbx-sr-only">Toggle</span>
                                </Button>
                            </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <img
                                className={"pbx-mt-2"}
                                src={theme === "dark" ? gitgrepExample : gitgrepExampleLight}
                                alt={"gitgrep example"}
                            />
                        </CollapsibleContent>
                    </Collapsible>

                    {gitgrepEnabled && (
                        <div className="pbx-grid pbx-gap-2">
                            <Label htmlFor="suffix">Suffix</Label>
                            <Input
                                id="suffix"
                                className={"pbx-w-60 pbx-border-slate-500"}
                                placeholder={"suffix"}
                                value={gitgrepSuffix}
                                onChange={(e) => setGitgrepSuffix(e.target.value)}
                                disabled={!gitgrepEnabled}
                                onClick={(e) => e.stopPropagation()}
                            />
                            <p className="pbx-space-x-1 pbx-text-sm pbx-text-muted-foreground">
                                <Code>{GITGREP_SUFFIX}</Code>
                                <span>will only search within</span>
                                <Code>.groovy</Code>
                                <span>files.</span>
                                <span>See</span>
                                <a
                                    className={"pbx-underline hover:pbx-text-foreground"}
                                    href="https://gitgrep.pricefx.eu"
                                    onClick={(e) => e.stopPropagation()}>
                                    gitgrep.pricefx.eu
                                </a>
                                <span>for suffix usage.</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Gitgrep
