import React from 'react'
import { useRouteError } from 'react-router-dom'

const ErrorPage = () => {
    const error = useRouteError()
    console.log("Error", error);
    
    return (

        <div className="flex flex-col items-center justify-center min-h-screen text-center">
            <h1 className="text-4xl font-bold mb-2">Xatolik yuz berdi 😢</h1>
            <p className="text-lg mb-4 text-gray-600">
                {error.statusText || error.message || "Noma'lum xatolik"}
            </p>
            <a href="/" className="btn btn-primary">Bosh sahifaga qaytish</a>
        </div>
    )
}

export default ErrorPage