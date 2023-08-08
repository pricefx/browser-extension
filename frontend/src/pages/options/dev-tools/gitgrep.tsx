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
            <div className="flex justify-center">
                <div
                    className={clsx(
                        "hover:border-foreground w-full max-w-xl cursor-pointer space-y-8 rounded-md border p-4 transition-transform duration-500",
                        gitgrepEnabled ? "border-primary max-h-screen" : "border-slate-500 max-h-[26rem]"
                    )}
                    onClick={() => setGitgrepEnabled((x) => !x)}>
                    <div className={"mt-2 grid grid-cols-2 gap-4 space-x-4"}>
                        <div className="w-72 space-y-1 ">
                            <p className="text-base font-semibold leading-none">{"GitGrep Code search"}</p>
                            <p className={"text-sm text-muted-foreground"}>
                                {"Search for code within pricefx repositories."}
                            </p>
                            <p className={"text-sm text-muted-foreground"}>{"*Requires a Pricefx gitlab account"}</p>
                        </div>
                        <div className={"flex justify-end"}>
                            <Switch checked={gitgrepEnabled} onCheckedChange={setGitgrepEnabled} />
                        </div>
                    </div>
                    <Collapsible>
                        <CollapsibleTrigger onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between">
                                <Button variant="ghost" className="p-2">
                                    <div className="text-sm font-semibold">Example</div>
                                    <ChevronsUpDown className="ml-2 h-4 w-4" />
                                    <span className="sr-only">Toggle</span>
                                </Button>
                            </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <img
                                className={"mt-2"}
                                src={theme === "dark" ? gitgrepExample : gitgrepExampleLight}
                                alt={"gitgrep example"}
                            />
                        </CollapsibleContent>
                    </Collapsible>

                    {gitgrepEnabled && (
                        <div className="grid gap-2">
                            <Label htmlFor="suffix">Suffix</Label>
                            <Input
                                id="suffix"
                                className={"w-60 border-slate-500"}
                                placeholder={"suffix"}
                                value={gitgrepSuffix}
                                onChange={(e) => setGitgrepSuffix(e.target.value)}
                                disabled={!gitgrepEnabled}
                                onClick={(e) => e.stopPropagation()}
                            />
                            <p className="space-x-1 text-sm text-muted-foreground">
                                <Code>{GITGREP_SUFFIX}</Code>
                                <span>will only search within</span>
                                <Code>.groovy</Code>
                                <span>files.</span>
                                <span>See</span>
                                <a
                                    className={"underline hover:text-foreground"}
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
