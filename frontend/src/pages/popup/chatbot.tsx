import {useEffect} from "react";
import {CHATBOT_URL} from "@/lib/defaults";


const Chatbot = () => {
    return <div className={"pbx-bg-white"}>
        <iframe
            id={"chatbot-iframe"}
            className={"pbx-h-full pbx-min-h-[32rem] pbx-w-full pbx-px-1"}
            src={CHATBOT_URL}
        />
    </div>
}

export default Chatbot