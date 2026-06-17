// "use client"
// import { useUser } from '@/app/provider'
// import Image from 'next/image';
// import React from 'react'

// function WelcomeContainer() {
//     const { user } = useUser();
//     return (
//         <div className='bg-white p-5 rounded-xl flex justify-between items-center'>
//             <div >
//                 <h2 className='text-lg font-bold'>Welcome Back, {user?.name}</h2>
//                 <h2 className='text-gray-500'>AI-Driver Interviews, Hassel-Free Hiring</h2>
//             </div>
//             {user && <Image src={user?.picture} alt='userAvatar' width={40} height={40} className='rounded-full' />}
//         </div>
//     )
// }

// export default WelcomeContainer

"use client"
import { useUser } from '@/app/provider'
import Image from 'next/image'
import React from 'react'
import { SidebarTrigger } from '@/components/ui/sidebar'

function WelcomeContainer() {
  const { user } = useUser();

  return (
    <div className='p-8 rounded-2xl flex justify-between items-center bg-[#1D1D1D]'>
      <div className='flex items-center gap-3'>
        {/* Sidebar toggle button */}
        <SidebarTrigger className='bg-gray-200 hover:bg-gray-300 p-2 rounded-full transition' />

        <div>
          <h2 className='text-lg font-bold'>Welcome Back, {user?.name}</h2>
          <h2 className='text-gray-500'>AI-Driven Interviews, Hassle-Free Hiring</h2>
        </div>
      </div>

      {user && (
        <Image
          src={user?.picture}
          alt='userAvatar'
          width={40}
          height={40}
          className='rounded-full'
        />
      )}
    </div>
  )
}

export default WelcomeContainer
