import {PricefxAppOnly} from "@/components/utilities/PriceFxAppOnly";
import type {PlasmoCSConfig, PlasmoGetInlineAnchor} from "plasmo";
import cssText from "data-text:@/style.css"
import {Storage} from "@plasmohq/storage";
import {useEffect, useState} from "react";
import {DEMO_CONFLUENCE_URL} from "@/lib/defaults";
import {usePricefxAutomation} from "@/hooks/usePricefxAutomation";
import {addProtocol} from "@/lib/utils";

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

const pricefxBuildIdSectionSelector = "div.ucAppHeader__appSwitcherBuildVersion"


// where component will be injected
export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return document.querySelector(pricefxBuildIdSectionSelector)
}

// injects tailwind css for use in styling of component
export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

const storageKey_demoVersion: string = "demoVersion"
export default PricefxAppOnly(() => {

    const pfxClient = usePricefxAutomation()
    const [demoVersion, setDemoVersion] = useState<string | undefined>(undefined)

    const getDemoVersion = async () => {
        let sessionDemoVersion: string = sessionStorage.getItem(storageKey_demoVersion)
        if (sessionDemoVersion === null || sessionDemoVersion === undefined) {
            sessionDemoVersion = await pfxClient.fetchDemoVersion()
            sessionStorage.setItem(storageKey_demoVersion, sessionDemoVersion)
        }

        if (sessionDemoVersion !== ""
            && sessionDemoVersion !== "null" && sessionDemoVersion !== "undefined"
            && sessionDemoVersion !== null && sessionDemoVersion !== undefined
        ) {
            setDemoVersion(sessionDemoVersion)
        }
    }

    useEffect(() => {
        getDemoVersion()
    }, []);

    return (
        <div className={"pbx-mx-auto -pbx-mt-4 pbx-flex pbx-flex-row pbx-text-xxs"}>
            {demoVersion && (
                <>
                    <p className={""}>Demo Version:&nbsp;&nbsp;</p>
                    <a className={"pbx-font-bold pbx-text-pricefx-blue"} target={"_blank"}
                       href={DEMO_CONFLUENCE_URL}>{demoVersion}</a>
                </>
            )}
        </div>
    )
})