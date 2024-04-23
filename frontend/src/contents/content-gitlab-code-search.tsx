import { useEffect, useState } from "react"
import cssText from "data-text:@/style.css"
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from "plasmo"

import { searchGitGrep } from "@/lib/utils"

export const gitlabBaseUrl: string = "https://gitlab.pricefx.eu"
export const gitlabDashboardPath: string = "/dashboard"

// url paths when component will run
export const config: PlasmoCSConfig = {
    matches: ["https://gitlab.pricefx.eu/*"]
}

// nav bar selector:  "nav[aria-label='Breadcrumbs']"
// pbx-top-bar selector: "div.top-bar-container"

// where component will be injected
export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return document.querySelector("nav[aria-label='Breadcrumbs']")
}

// injects tailwind css for use in styling of component
export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

// the component that will be injected at the location specified in above PlasmoGetInlineAnchor
const GitlabHeaderInject = () => {
    const [searchTerm, setSearchTerm] = useState<string>("")
    const [isDashboard, setIsDashboard] = useState<boolean>(false)
    const [searchInContext, setSearchInContext] = useState<boolean>(false)
    const [contextType, setContextType] = useState<string>("Context")

    useEffect(() => {
        checkIsDashboard()
        setChecked()

        if (document.body.getAttribute("data-project")) setContextType("Project")
        else if (document.body.getAttribute("data-group")) setContextType("Group")
        else setSearchInContext(false)
    }, [])

    const checkIsDashboard = () => {
        setIsDashboard(window.location.pathname.startsWith(gitlabDashboardPath))
    }

    // check the search-in-context checkbox only if on a project or group page
    const setChecked = (checked: boolean = true) => {
        checkIsDashboard()
        // auto-uncheck searchInContext if on dashboard (lacking group or project context in URL)
        if (!isDashboard) setSearchInContext(checked)
        else setSearchInContext(false)
    }

    const doCodeSearch = () => {
        if (searchTerm) {
            const contextSuffix = searchInContext ? `r:${window.location.pathname.split("/-/")?.at(0)}` : ""
            searchGitGrep(searchTerm, contextSuffix)
            setSearchTerm("")
        }
    }

    return (
        <div className={"pbx-flex pbx-flex-row pbx-items-center pbx-justify-items-center"}>
            <input
                id={"pfxExt-CodeSearch-SearchInput"}
                type={"search"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder=" 🔍 Search for Code"
                className="pbx-border pbx-border-gray-500 pbx-rounded pbx-h-8 placeholder-gray-500 pbx-w-80 pbx-p-2 outline-offset-2 outline-blue-600"
                // submit on enter key
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        doCodeSearch()
                    }
                }}
            />
            {!isDashboard && (
                <div className={`pbx-mx-4`}>
                    <label htmlFor={"pfxExt-CodeSearch-InContext"}>In {contextType}</label>
                    <input
                        id={"pfxExt-CodeSearch-InContext"}
                        onChange={(e) => setChecked(e.target.checked)}
                        checked={searchInContext}
                        type="checkbox"
                        className={"pbx-mx-2"}
                    />
                </div>
            )}
            <input
                type={"submit"}
                value={"Search"}
                className={"pbx-rounded pbx-h-8 pbx-px-2 pbx-bg-blue-500 pbx-cursor-pointer"}
                onClick={doCodeSearch}
            />
        </div>
    )
}

export default GitlabHeaderInject
