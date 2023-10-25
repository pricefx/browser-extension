import { ArchiveRestore } from "lucide-react"

import { Button } from "@/components/ui/button"
import Code from "@/features/Code"
import { Container } from "@/pages/options"

const ArchiveTable = ({ archivedData, restoreLogin }) => {
    if (archivedData.length === 0) {
        return <></>
    }

    return (
        <Container>
            <div className={"text-base"}>
                <div className={"text-lg font-bold"}>Archived Logins</div>
                <br></br>
                <div className={"grid grid-cols-5"}>
                    <div>
                        <Code>{"URL"}</Code>
                    </div>
                    <div>
                        <Code>{"PARTITION"}</Code>
                    </div>
                    <div>
                        <Code>{"USERNAME"}</Code>
                    </div>
                    <div>
                        <Code>{"COLOUR"}</Code>
                    </div>
                </div>
                {archivedData.map((item) => (
                    <div
                        key={item.url + item.partition + item.username}
                        className={"mb-1 grid grid-cols-5 items-center"}>
                        <div>{item.url}</div>
                        <div>{item.partition}</div>
                        <div>{item.username}</div>
                        <div style={{ backgroundColor: item.colour }} className={"w-fit px-4 py-1"}>
                            {item.colour}
                        </div>
                        <Button
                            className={"w-fit"}
                            variant={"secondary"}
                            onClick={() => {
                                restoreLogin(item)
                            }}>
                            <ArchiveRestore className={"icon-md mr-2"} />
                            Restore
                        </Button>
                    </div>
                ))}
            </div>
        </Container>
    )
}

export default ArchiveTable
