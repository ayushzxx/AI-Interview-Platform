import { Button } from '@/components/ui/button'
import { ArrowRight, Copy, Send } from 'lucide-react'
import moment from 'moment'
import Link from 'next/link'
import React from 'react'
import { toast } from 'sonner'

function InterviewCard({ interview, viewDetail = false }) {

    const url = process.env.NEXT_PUBLIC_HOST_URL + '/' + interview?.interview_id

    const copyLink = () => {
        navigator.clipboard.writeText(url);
        toast('Copied')
    }

    const onSend = () => {
        window.location.href = "mailto:smcazz66@gmail.com?subject=AiCruiter Interview Link & body=Interview Link:" + url;
    }

    // const onSend = () => {
    //     const subject = encodeURIComponent("AiCruiter Interview Link");
    //     const body = encodeURIComponent(`Interview Link: ${url}`);
    //     const mailtoLink = `mailto:smcazz66@gmail.com?subject=${subject}&body=${body}`;

    //     const a = document.createElement('a');
    //     a.href = mailtoLink;
    //     a.target = '_blank'; // optional — opens in a new tab/window
    //     a.click();
    // };


    return (
        <div className='p-8 rounded-2xl bg-[#1D1D1D]'>
            <div className='flex items-center justify-between'>
                <div className='h-[40px] w-[40px] bg-blue-500 rounded-full'>
                </div>
                <h2 className='text-sm'>{moment(interview?.created_at).format('DD MMM YYYY')}</h2>
            </div>
            <h2 className='mt-3 font-bold text-lg'>{interview?.jobPosition}</h2>
            <h2 className='mt-2 flex justify-between text-gray-500'>{interview?.duration}
                <span className='text-blue-500'>{interview['interview-feedback']?.length}Candidates</span>
            </h2>
            {!viewDetail ? <div className='flex gap-3 justify-between mt-5 flex-wrap'>
                <Button className={'cursor-pointer '} onClick={copyLink}><Copy />Copy Link</Button>
                <Button className={'cursor-pointer'} onClick={onSend}><Send /> Send</Button>
            </div>
                :
                <Link href={'/scheduled-interviews/' + interview?.interview_id + "/details"}>
                    <Button className='mt-5 w-full bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white' variant='outline'>View Detail <ArrowRight /></Button>
                </Link>
            }
        </div>
    )
}

export default InterviewCard