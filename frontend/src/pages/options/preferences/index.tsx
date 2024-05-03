import { Storage } from "@plasmohq/storage"

import { PartitionLabelPosition } from "@/lib/defaults"
import { Container } from "@/pages/options"
import PreferenceItemBool from "@/pages/options/preferences/components/PreferenceItemBool"
import PreferenceItemSelect from "@/pages/options/preferences/components/PreferenceItemSelect"
import { StorageKey } from "@/storage/keys"

const syncStorage = new Storage({
    area: "sync"
})

const PartitionLabelOptions = [
    { value: PartitionLabelPosition.FOOTER, label: "Footer" },
    { value: PartitionLabelPosition.TOP, label: "Top" },
    { value: PartitionLabelPosition.HIDDEN, label: "Hidden" }
]

export const defaultPartitionLabelOption = PartitionLabelOptions.find(
    (option) => option.value === PartitionLabelPosition.HIDDEN
)
const Preferences = () => {
    return (
        <>
            <Container>
                <div className="pbx-flex pbx-justify-center">
                    <div className={"pbx-w-full pbx-space-y-4"}>
                        <p className={"pbx-py-4 pbx-text-base pbx-font-semibold"}>Extension preferences</p>
                        <PreferenceItemBool
                            title={"Show Recent Logins"}
                            description={"Display recent logins on the vault login page"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefShowRecentLogins}
                            defaultValue={(pref) => (pref !== undefined ? pref : true)}
                        />
                    </div>
                </div>
            </Container>

            <Container>
                <div className="pbx-flex pbx-justify-center">
                    <div className={"pbx-w-full pbx-space-y-4"}>
                        <p className={"pbx-py-4 pbx-text-base pbx-font-semibold"}>
                            UI tweaks, mostly visual changes for power-users of Pricefx
                        </p>
                        <PreferenceItemBool
                            title={"Show Chatbot"}
                            description={"Embedded Pricefx Chatbot"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefChatBotEnabled}
                            defaultValue={(pref) => (pref !== undefined ? pref : true)}
                        />
                        <PreferenceItemSelect
                            title={"Partition Label Position"}
                            description={"Show the current partition and username in the top bar or in a footer"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefPartitionLabelPosition}
                            selectOptions={PartitionLabelOptions}
                            defaultValue={(pref) => (pref !== undefined ? pref : defaultPartitionLabelOption)}
                        />
                        <PreferenceItemBool
                            title={"Minify Scrollbars"}
                            description={"Scrollbars taking too much real-estate? Minify!"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefScrollBarsMinified}
                        />
                        <PreferenceItemBool
                            title={"Gradient Header"}
                            description={"Pfx Gradient colors for all header bars"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefGradientHeaderEverywhere}>
                            <div className="pbx-mt-0 pbx-w-full pbx-bg-gradient-to-r pbx-from-[#41b6e6] pbx-to-[#a3d28d]">&nbsp;</div>
                        </PreferenceItemBool>
                        <PreferenceItemBool
                            title={"Pricefx Dark Mode"}
                            description={"Dark mode for Pricefx. (Feedback encouraged)"}
                            syncStorage={syncStorage}
                            storageKey={StorageKey.PrefPfxDarkMode}
                        />
                    </div>
                </div>
            </Container>
        </>
    )
}

export default Preferences
