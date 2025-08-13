import React from 'react'
import ContainerTemplate from '../components/ContainerTemplate'
import TitleTemplate from '../components/TitleTemplate'
import { useEffect, useState } from 'react'
import axios from "axios"

const MyShops = () => {
  const URL = import.meta.env.VITE_BACKEND_URL + '/api/shops'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [shops, setShops] = useState([])


  console.log(shops);
  

  const getShops = async () => {
    try {
      const response = await axios.get(URL)
      setShops(response.data)
      console.log(response.data, "get shops working");
      setLoading(true)
    } catch (error) {
      setError(error, "Xato")
      console.error('Xatolik');
      
    } finally {
      setLoading(false)
      setError(null)
    }
  }
  useEffect(() => {
    getShops()
  }, [])
  return (
    <ContainerTemplate>
      <div>
        <div>
          <TitleTemplate title='All Users' description='Here is all users list' />
        </div>
        <div>
          <div className="overflow-x-auto mt-5 bg-base-100 rounded-lg">
            <table className="table">
              {/* head */}
              <thead>
                <tr>
                  <th>
                    <label>
                      <p>ID</p>
                    </label>
                  </th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Settings</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={5}>
                    <div className="flex justify-center items-center p-5">
                      <span className="loading loading-spinner loading-lg"></span>
                    </div>
                  </td>
                </tr>

                <tr>
                  <th>
                    <label>
                      {/* {user._id} */}
                      <p>ss</p>
                    </label>
                  </th>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="mask mask-squircle bg-base-300 h-12 w-12">
                          <img
                          // {user.img}
                            src=''
                            alt="Avatar Tailwind CSS Component"
                          />
                        </div>
                      </div>
                      <div>
                        {/* {user.username} */}
                        <div className="font-bold">sss</div>
                        {/* {user.role} */}
                        <div className="text-sm opacity-50">sss</div>
                      </div>
                    </div>
                  </td>
                  {/* {user.email} */}
                  <td></td>
                  <td>Purple</td>
                  <th>
                    <button className="btn btn-ghost btn-xs">details</button>
                  </th>
                </tr>

                <tr>
                  <td colSpan={5} className="text-center p-5">
                    Users not found
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ContainerTemplate>
  )
}

export default MyShops