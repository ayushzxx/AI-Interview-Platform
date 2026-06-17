import React from 'react'
import DashboardProvider from './provider'

function DashboardLayout({ children }) {
    return (
        <div className='bg-[#000000] text-white'>
            <DashboardProvider>
                <div>
                    {children}
                </div>
            </DashboardProvider>
        </div>
    )
}

export default DashboardLayout