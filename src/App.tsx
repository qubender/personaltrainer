import { useState, useEffect } from 'react'
import type { Customer } from "./Customer"
import type { Training, NewTraining } from './Training.tsx'
import CustomerTable from "./CustomerTable.tsx"
import TrainingTable from './TrainingTable.tsx'
import './App.css'
import { Container } from '@mui/material'
import type { NewCustomer } from './Customer'

function App() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [trainings, setTrainings] = useState<Training[]>([])
  const [newCustomer, setNewCustomer] = useState<NewCustomer>({
    firstname: '',
    lastname: '',
    streetaddress: '',
    postcode: '',
    city: '',
    email: '',
    phone: ''
  })
  const [newTraining, setNewTraining] = useState<NewTraining>({
    date: '',
    duration: 0,
    activity: ''
})

  useEffect(() => {
    fetch("https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/")
      .then(response => response.json())
      .then(data => fetch(data._links.customers.href))
      .then(response => response.json())
      .then(data => {
        console.log("Customer self link:", data._embedded.customers[0]._links.self)
        setCustomers(data._embedded.customers)
      })
      .catch(error => console.error("Fetch error:", error))
  }, [])

  useEffect(() => {
    fetch("https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/")
      .then(response => response.json())
      .then(data => fetch(data._links.trainings.href))
      .then(response => response.json())
      .then(async data => {
        const trainingsWithCustomers = await Promise.all(
          data._embedded.trainings.map(async (training: Training) => {
            const response = await fetch(training._links.customer.href)
            const customer: Customer = await response.json()

            return { ...training, customer }
          })
        )
        setTrainings(trainingsWithCustomers)
      })
      .catch(error => console.error("Fetch error:", error))
  }, [])

  const addCustomer = async () => {
    try {
      const response = await fetch(
        "https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/customers",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(newCustomer)
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }

      const addedCustomer = await response.json()

      setCustomers(prev => [...prev, addedCustomer])

    } catch (error) {
      console.error("Adding customer failed:", error)
    }
  }

  const updateCustomer = async (customerUrl: string, updatedCustomer: NewCustomer) => {
    try {
        const response = await fetch(customerUrl, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedCustomer)
        })

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`)
        }

        setCustomers(prev =>
            prev.map(customer =>
                customer._links.self.href === customerUrl
                    ? { ...customer, ...updatedCustomer }
                    : customer
            )
        )
    } catch (error) {
        console.error("Customer update failed:", error)
    }
  }

  const deleteCustomer = async (customerUrl: string) => {
    try {
        const response = await fetch(customerUrl, {
            method: "DELETE"
        })

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`)
        }

        setCustomers(prev =>
            prev.filter(customer =>
                customer._links.self.href !== customerUrl
            )
        )
    } catch (error) {
        console.error("Customer deletion failed:", error)
    }
}

const addTraining = async (customerUrl: string) => {
    try {
        const response = await fetch(
            "https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/trainings",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...newTraining,
                    customer: customerUrl
                })
            }
        )

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`)
        }

        const addedTraining = await response.json()

        const customer = customers.find(
            c => c._links.self.href === customerUrl
        )

        setTrainings(prev => [...prev,{ ...addedTraining, customer }])

    } catch (error) {
        console.error("Training addition failed:", error)
    }
}

const deleteTraining = async (trainingUrl: string) => {
    try {
        const response = await fetch(trainingUrl, {
            method: "DELETE"
        })

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`)
        }

        setTrainings(prev =>
            prev.filter(training =>
                training._links.self.href !== trainingUrl
            )
        )
    } catch (error) {
        console.error("Training deletion failed:", error)
    }
}
  return (
    <Container maxWidth="xl">
      <CustomerTable
        customers={customers}
        newCustomer={newCustomer}
        setNewCustomer={setNewCustomer}
        addCustomer={addCustomer}
        updateCustomer={updateCustomer}
        deleteCustomer={deleteCustomer} />
      <TrainingTable
        trainings={trainings}
        customers={customers}
        newTraining={newTraining}
        setNewTraining={setNewTraining}
        addTraining={addTraining}
        deleteTraining={deleteTraining} />
    </Container>
  )
}

export default App


