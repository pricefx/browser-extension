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
            <div className={"pbx-text-base"}>
                <div className={"pbx-text-lg pbx-font-bold"}>Archived Logins</div>
                <br></br>
                <div className={"pbx-grid pbx-grid-cols-5"}>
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
                        className={"pbx-mb-1 pbx-grid pbx-grid-cols-5 pbx-items-center"}>
                        <div>{item.url}</div>
                        <div>{item.partition}</div>
                        <div>{item.username}</div>
                        <div style={{ backgroundColor: item.colour }} className={"pbx-w-fit pbx-px-4 pbx-py-1"}>
                            {item.colour}
                        </div>
                        <Button
                            className={"pbx-w-fit"}
                            variant={"secondary"}
                            onClick={() => {
                                restoreLogin(item)
                            }}>
                            <ArchiveRestore className={"icon-md pbx-mr-2"} />
                            Restore
                        </Button>
                    </div>
                ))}
            </div>
        </Container>
    )
}

export default ArchiveTable
