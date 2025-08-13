import React, { useEffect, useState } from 'react'
import ContainerTemplate from '../components/ContainerTemplate'
import TitleTemplate from '../components/TitleTemplate'
import { CiImageOn } from "react-icons/ci";
import axios from "axios"
import { IoAddSharp } from "react-icons/io5";


const CreateShop = () => {
    const URL = import.meta.env.VITE_BACKEND_URL + "/api/shops"
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [shop, setShop] = useState({
        shopname: "",
        description: "",
        logotype: "",
        address: ""
    })



    console.log(URL);
    
    const handleCHange = (e) => {
        setShop({ ...shop, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        try {
            setLoading(true)
            const response = await axios.post(URL, shop)
            console.log(response, shop, "Post shops working");
            getShop()
        } catch (error) {
            setError(error, 'Xato')
        } finally {
            setLoading(false)
            setError(null)
            setShop({
                shopname: "",
                description: "",
                logotype: "",
                address: ""
            })
        }
    }

    return (
        <ContainerTemplate>
            <div>
                <div>
                    <TitleTemplate title='Create shop' />
                </div>
                <div className='flex flex-col gap-10 mt-5'>
                    <div className='grid grid-cols-2  items-center'>
                        <div>
                            <TitleTemplate title="Logo" description="Upload your shop logo from here" />
                        </div>
                        <div className='h-40'>
                            <label name="logotype" value={shop.logotype} onChange={handleCHange} htmlFor="file" className='border border-primary rounded-xl h-full flex items-center justify-center gap-2'>
                                <span><CiImageOn className='text-5xl opacity-40' /></span>
                                <input name='images' type="file" className='hidden' id='file' />
                            </label>
                        </div>
                    </div>
                    <div className='grid grid-cols-2 items-center'>
                        <div className='max-w-[50%]'>
                            <TitleTemplate title="Basic Info" description="Add some basic info about your shop from here" />
                        </div>
                        <div className='border border-primary rounded-lg'>
                            <fieldset className="fieldset bg-base-200 border-base-300 rounded-box  border p-4">
                                <label className="label">Name</label>
                                <input name='shopname' value={shop.shopname} onChange={handleCHange} type="text" className="input input-accent w-full" placeholder="Name" />

                                <label className="label">Description</label>
                                <input name='description' value={shop.description} onChange={handleCHange} type="text" className="input input-accent w-full" placeholder="Description" />

                                <label className="label">Address</label>
                                <input name='address' value={shop.address} onChange={handleCHange} type="text" className="input input-accent w-full" placeholder="Address" />
                            </fieldset>
                        </div>
                    </div>
                    <div className='flex justify-center'>
                        <button onClick={handleSubmit} className='btn btn-primary w-full'><IoAddSharp /> Add</button>
                    </div>
                </div>
            </div>
        </ContainerTemplate>
    )
}

export default CreateShop