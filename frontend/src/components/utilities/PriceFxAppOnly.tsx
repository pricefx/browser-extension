import { useSessionStorage } from "usehooks-ts"

import { StorageKey } from "@/storage/keys"

export const PricefxAppOnly = (Component) => {
    return (props) => {
        if (isPricefxApp()) {
            return null
        }
        return <Component {...props} />
    }
}

export const isPricefxApp = () => {
    const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition)
    return !!partitionFromSessionStorage
}
