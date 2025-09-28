import React, { useEffect, useState } from 'react'
import { fetchUsers, createUser, deleteUser } from './api'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

const schema = z.object({
  firstname: z.string().trim().min(1, 'First name is required').max(100),
  lastname:  z.string().trim().min(1, 'Last name is required').max(100),
  age:       z.coerce.number().int().min(0).max(120),
  date_of_birth: z.string().min(1, 'DOB is required'),
})


export default function App() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [toast, setToast] = useState({ type: '', msg: '' })

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
        useForm({ resolver: zodResolver(schema), defaultValues: { firstname:'', lastname:'', age:'', date_of_birth:'' } })

    const load = async () => {
        setLoading(true)
        try {
            const data = await fetchUsers()
            setUsers(data)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { 
        load() 
    }, [])

    const onSubmit = async (form) => {
        setToast({ type: '', msg: '' })
        try {
            await createUser(form)
            reset()
            setToast({ type: 'success', msg: 'User created' })
            await load()
        } catch (error) {
            setToast({ type: 'error', msg: error.message })
        }
    }

    const onDelete = async (id) => {
        if (!confirm(`Delete user #${id}?`)) return
        try {
            await deleteUser(id)
            setToast({ type: 'success', msg: `Deleted user ${id}` })
            await load()
        } catch (error) {
            setToast({ type: 'error', msg: error.message })
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-4xl font-bold text-indigo-600">Add or Remove Users</h1>
            </header>

            {/* Alerts */}
            {toast.msg && (
                <div
                    className={`mb-6 rounded-lg border px-4 py-2 text-sm ${
                        toast.type === 'error'
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : 'border-green-300 bg-green-50 text-green-700'
                    }`}
                >
                    {toast.msg}
                </div>
            )}

            {/* Add User Form */}
            <section className="mb-10 rounded-xl border bg-white shadow">
                <div className="border-b px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">Add a new user</h2>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 p-6 md:grid-cols-2">
                    {/* Firstname */}
                    <div>
                        <label htmlFor="firstname" className="block text-sm font-medium text-gray-700">
                            First name
                        </label>
                        <input
                            id="firstname"
                            {...register('firstname')}
                            className="mt-1 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="Sam"
                        />
                        {errors.firstname && (
                            <p className="mt-1 text-sm text-red-600">{errors.firstname.message}</p>
                        )}
                    </div>

                    {/* Lastname */}
                    <div>
                        <label htmlFor="lastname" className="block text-sm font-medium text-gray-700">
                            Last name
                        </label>
                        <input
                            id="lastname"
                            {...register('lastname')}
                            className="mt-1 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="Smith"
                        />
                        {errors.lastname && (
                            <p className="mt-1 text-sm text-red-600">{errors.lastname.message}</p>
                        )}
                    </div>

                    {/* Age */}
                    <div>
                        <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                            Age
                        </label>
                        <input
                            id="age"
                            type="number"
                            {...register('age')}
                            className="mt-1 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="30"
                        />
                        {errors.age && (
                            <p className="mt-1 text-sm text-red-600">{errors.age.message}</p>
                        )}
                    </div>

                    {/* Date of birth */}
                    <div>
                        <label htmlFor="dob" className="block text-sm font-medium text-gray-700">
                            Date of Birth
                        </label>
                        <input
                            id="dob"
                            type="date"
                            {...register('date_of_birth')}
                            className="mt-1 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {errors.date_of_birth && (
                            <p className="mt-1 text-sm text-red-600">{errors.date_of_birth.message}</p>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="md:col-span-2 flex gap-3">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-white shadow hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Saving…' : 'Create'}
                        </button>
                        <button
                            type="button"
                            onClick={() => reset()}
                            className="rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm hover:bg-gray-50"
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </section>

            {/* Users Table */}
            <section className="rounded-xl border bg-white shadow-lg">
                <div className="border-b px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">All Users</h2>
                </div>
                {loading ? (
                    <div className="p-6 text-gray-500">
                        Loading…
                    </div>
                    ) : users.length === 0 ? (
                        <div className="p-6 text-gray-500">No users added yet.</div>
                    ) : (
                    <div className="overflow-x-auto p-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['ID','First','Last','Age','DOB',''].map((h) => (
                                        <th key={h} className="px-4 py-2 text-left text-xs font-semibold uppercase text-gray-600">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {users.map((u) => (
                                    <tr key={u.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-2">{u.id}</td>
                                        <td className="px-4 py-2">{u.firstname}</td>
                                        <td className="px-4 py-2">{u.lastname}</td>
                                        <td className="px-4 py-2">{u.age}</td>
                                        <td className="px-4 py-2">{u.date_of_birth}</td>
                                        <td className="px-4 py-2 text-right">
                                            <button
                                                onClick={() => onDelete(u.id)}
                                                className="rounded-md bg-red-100 px-3 py-1 text-sm text-red-600 hover:bg-red-200"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    )
}