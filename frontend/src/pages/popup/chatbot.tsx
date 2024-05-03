import {useEffect} from "react";
import {CHATBOT_URL} from "@/lib/defaults";


const Chatbot = () => {
    return <>
        <iframe
            id={"chatbot-iframe"}
            sandbox="allow-scripts allow-same-origin"
            className={"pbx-h-full pbx-min-h-[32rem] pbx-w-full pbx-px-1"}
            src={CHATBOT_URL}
        />
    </>
}

export default Chatbot