import type { Customer } from "./Customer"
import { useState } from "react"
import type { NewCustomer } from "./Customer";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { TextField } from '@mui/material'

interface Props {
    customers: Customer[]
    newCustomer: NewCustomer
    addCustomer: () => void
    setNewCustomer: React.Dispatch<React.SetStateAction<NewCustomer>>
    updateCustomer: (customerUrl: string, updatedCustomer: NewCustomer) => Promise<void>
    deleteCustomer: (customerUrl: string) => Promise<void>
}

function CustomerTable({ customers, newCustomer, setNewCustomer, addCustomer, updateCustomer, deleteCustomer }: Props) {

    const [order, setOrder] = useState<'asc' | 'desc'>('asc')
    const [orderBy, setOrderBy] = useState<keyof Customer>('firstname')
    const [search, setSearch] = useState('')
    const [open, setOpen] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [editCustomer, setEditCustomer] = useState<NewCustomer>({
    firstname: '',
    lastname: '',
    streetaddress: '',
    postcode: '',
    city: '',
    email: '',
    phone: ''
    })
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null)

    const handleSort = (property: keyof Customer) => {
        const isAsc = orderBy === property && order === 'asc'
        setOrder(isAsc ? 'desc' : 'asc')
        setOrderBy(property)
    }

    const sortedCustomers = [...customers].sort((a, b) => {
        const valueA = String(a[orderBy]).toLowerCase()
        const valueB = String(b[orderBy]).toLowerCase()
        return order === 'asc'
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA)
    })

    const filteredCustomers = sortedCustomers.filter((customer) =>
        Object.values({
            firstname: customer.firstname,
            lastname: customer.lastname,
            streetaddress: customer.streetaddress,
            postcode: customer.postcode,
            city: customer.city,
            email: customer.email,
            phone: customer.phone
        }).some((value) =>
            String(value).toLowerCase().includes(search.toLowerCase())
        )
    )

    const headCells = [
        { id: "firstname", numeric: false, disablePadding: true, label: "Firstname" },
        { id: "lastname", numeric: false, disablePadding: false, label: "Lastname" },
        { id: "streetaddress", numeric: false, disablePadding: false, label: "Street address" },
        { id: "postcode", numeric: false, disablePadding: false, label: "Postcode" },
        { id: "city", numeric: false, disablePadding: false, label: "City" },
        { id: "email", numeric: false, disablePadding: false, label: "Email" },
        { id: "phone", numeric: false, disablePadding: false, label: "Phone" },
    ];

    return (

        <>

            <Button onClick={() => setOpen(true)}>
                Add customer
            </Button>
            <TableContainer component={Paper}>

                <TextField
                    label="Search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
                <Table>
                    <TableHead>
                        <TableRow>
                            {headCells.map((cell) => (
                                <TableCell key={cell.id}>
                                    <TableSortLabel
                                        active={orderBy === cell.id}
                                        direction={orderBy === cell.id ? order : 'asc'}
                                        onClick={() => handleSort(cell.id as keyof Customer)}
                                    >
                                        {cell.label}
                                    </TableSortLabel>
                                </TableCell>
                            ))}
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {filteredCustomers.map((customer) => (
                            <TableRow key={customer._links.self.href}>
                                <TableCell>{customer.firstname}</TableCell>
                                <TableCell>{customer.lastname}</TableCell>
                                <TableCell>{customer.streetaddress}</TableCell>
                                <TableCell>{customer.postcode}</TableCell>
                                <TableCell>{customer.city}</TableCell>
                                <TableCell>{customer.email}</TableCell>
                                <TableCell>{customer.phone}</TableCell>
                                <TableCell>
                                        <Button onClick={() => {
                                            setSelectedCustomer(customer)
                                            setEditCustomer({
                                                firstname: customer.firstname,
                                                lastname: customer.lastname,
                                                streetaddress: customer.streetaddress,
                                                postcode: customer.postcode,
                                                city: customer.city,
                                                email: customer.email,
                                                phone: customer.phone
                                                })
                                            }}>
                                            Edit
                                        </Button>
                                        <Button
                                            color="error"
                                            onClick={() => setCustomerToDelete(customer)}>
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog
                open={selectedCustomer !== null}
                onClose={() => setSelectedCustomer(null)}
            >
                <DialogTitle>Edit customer</DialogTitle>

                <DialogContent>
                    <TextField
                        label="First name"
                        value={editCustomer.firstname}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            firstname: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="Last name"
                        value={editCustomer.lastname}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            lastname: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="Street address"
                        value={editCustomer.streetaddress}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            streetaddress: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="Postcode"
                        value={editCustomer.postcode}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            postcode: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="City"
                        value={editCustomer.city}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            city: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="Email"
                        value={editCustomer.email}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            email: e.target.value
                        })}
                        fullWidth
                    />

                    <TextField
                        label="Phone number"
                        value={editCustomer.phone}
                        onChange={(e) => setEditCustomer({
                            ...editCustomer,
                            phone: e.target.value
                        })}
                        fullWidth
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setSelectedCustomer(null)}>
                        Cancel
                    </Button>

                    <Button variant="contained" onClick={async () => {
                        if (selectedCustomer) {
                            await updateCustomer(
                                selectedCustomer._links.self.href,
                                editCustomer
                            )
                            setSelectedCustomer(null)
                        }
                    }}>
                        Apply
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog open={open} onClose={() => setOpen(false)}>
                <TextField
                    label="First name"
                    value={newCustomer.firstname}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            firstname: e.target.value
                        })
                    }
                />
                <TextField
                    label="Last name"
                    value={newCustomer.lastname}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            lastname: e.target.value
                        })
                    }
                />
                <TextField
                    label="Street address"
                    value={newCustomer.streetaddress}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            streetaddress: e.target.value
                        })
                    }
                />
                <TextField
                    label="Post code"
                    value={newCustomer.postcode}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            postcode: e.target.value
                        })
                    }
                />
                <TextField
                    label="City"
                    value={newCustomer.city}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            city: e.target.value
                        })
                    }
                />
                <TextField
                    label="Email"
                    value={newCustomer.email}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            email: e.target.value
                        })
                    }
                />
                <TextField
                    label="Phone number"
                    value={newCustomer.phone}
                    onChange={(e) =>
                        setNewCustomer({
                            ...newCustomer,
                            phone: e.target.value
                        })
                    }
                />
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>
                        Cancel
                    </Button>

                    <Button onClick={async () => {
                        await addCustomer()
                        setOpen(false)
                    }}>
                        Add
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={customerToDelete !== null}
                onClose={() => setCustomerToDelete(null)}
                >
                <DialogTitle>Delete customer</DialogTitle>

                <DialogContent>
                    Are you sure you want to delete {customerToDelete?.firstname} {customerToDelete?.lastname}?
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setCustomerToDelete(null)}>
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={async () => {
                            if (customerToDelete) {
                                await deleteCustomer(customerToDelete._links.self.href)
                                setCustomerToDelete(null)
                            }
                        }}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}


export default CustomerTable