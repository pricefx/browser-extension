import { StorageKey } from "@/storage/keys"

export const PricefxAppOnly = (Component) => {
    return (props) => {
        if (!isPricefxApp()) {
            return null
        }
        return <Component {...props} />
    }
}

export const isPricefxApp = (): boolean => {
    const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition)
    const appUrlPatterns = ["/app/", "/unity", "/pricefx/"]

    return !!partitionFromSessionStorage || appUrlPatterns.some((pattern) => window.location.pathname.includes(pattern))
}
