import { DataGrid } from "@mui/x-data-grid"
import type { GridColDef } from "@mui/x-data-grid"
import type { Training, NewTraining } from "./Training"
import type { Customer } from "./Customer"
import { DatePicker } from "@mui/x-date-pickers"
import { LocalizationProvider } from "@mui/x-date-pickers"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import type { Dispatch, SetStateAction } from "react"
import { useState } from "react"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogTitle from "@mui/material/DialogTitle"
import DialogContent from "@mui/material/DialogContent"
import DialogActions from "@mui/material/DialogActions"
import TextField from "@mui/material/TextField"
import MenuItem from "@mui/material/MenuItem"
import dayjs from "dayjs"

interface Props {
    trainings: Training[]
    customers: Customer[]
    newTraining: NewTraining
    setNewTraining: Dispatch<SetStateAction<NewTraining>>
    addTraining: (customerUrl: string) => Promise<void>
    deleteTraining: (trainingUrl: string) => Promise<void>
}

function TrainingTable({ 
                trainings,
                customers,
                newTraining,
                setNewTraining,
                addTraining,
                deleteTraining
            }: Props) {

    const [open, setOpen] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState("")
    const [trainingToDelete, setTrainingToDelete] = useState<Training | null>(null)
    const columns: GridColDef<Training>[] = [
        {
            field: 'customer',
            headerName: 'Customer',
            flex: 1,
            valueGetter: (value, row) =>
                row.customer
                    ? `${row.customer.firstname} ${row.customer.lastname}`
                    : 'Unknown'

        },
        {
            field: 'date',
            headerName: 'Date',
            flex: 1,
            renderCell: (params) =>
                new Date(params.value).toLocaleString('fi-FI')
        },
        {
            field: 'duration',
            headerName: 'Duration (min)',
            flex: 1
        },
        {
            field: 'activity',
            headerName: 'Activity',
            flex: 1
        },
        {
            field: 'actions',
            headerName: 'Actions',
            flex: 1,
            sortable: false,
            renderCell: (params) => (
                <Button
                    color="error"
                    onClick={() => setTrainingToDelete(params.row)}
                >
                    Delete
                </Button>
            )
        }
    ]

    return (
        <div style={{ height: 400, width: '100%' }}>
            <Button onClick={() => setOpen(true)}>
                Add training
            </Button>
            <DataGrid
                rows={trainings}
                columns={columns}
                getRowId={(training) => training._links.self.href}
                showToolbar
            />
            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Add training</DialogTitle>

                <DialogContent>
                    <TextField
                        select
                        label="Customer"
                        value={selectedCustomer}
                        onChange={(e) => setSelectedCustomer(e.target.value)}
                        fullWidth
                        margin="normal"
                    >
                        {customers.map((customer) => (
                            <MenuItem
                                key={customer._links.self.href}
                                value={customer._links.self.href}
                            >
                                {customer.firstname} {customer.lastname}
                            </MenuItem>
                        ))}
                    </TextField>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label="Date"
                            value={newTraining.date ? dayjs(newTraining.date) : null}
                            onChange={(newValue) =>
                                setNewTraining({
                                    ...newTraining,
                                    date: newValue ? newValue.format("YYYY-MM-DDTHH:mm:ss") : ''
                                })
                            }
                        />
                    </LocalizationProvider>
                    <TextField
                        label="Duration (min)"
                        type="number"
                        value={newTraining.duration}
                        onChange={(e) =>
                            setNewTraining({
                                ...newTraining,
                                duration: Number(e.target.value)
                            })
                        }
                        fullWidth
                        margin="normal"
                    />
                    <TextField
                        label="Activity"
                        value={newTraining.activity}
                        onChange={(e) =>
                            setNewTraining({
                                ...newTraining,
                                activity: e.target.value
                            })
                        }
                        fullWidth
                        margin="normal"
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpen(false)}>
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={async () => {
                            if (selectedCustomer) {
                                await addTraining(selectedCustomer)
                                setOpen(false)
                                setSelectedCustomer("")
                            }
                        }}
                    >
                        Apply
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={trainingToDelete !== null}
                onClose={() => setTrainingToDelete(null)}
            >
                <DialogTitle>Delete training</DialogTitle>

                <DialogContent>
                    Are you sure you want to delete this training?
                    {trainingToDelete?.activity}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setTrainingToDelete(null)}>
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={async () => {
                            if (trainingToDelete) {
                                await deleteTraining(trainingToDelete._links.self.href)
                                setTrainingToDelete(null)
                            }
                        }}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}

export default TrainingTable