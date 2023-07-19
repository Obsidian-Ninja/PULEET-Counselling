import { assets, last_updated } from '../assets/assets.js'
import { Link } from 'react-router-dom'

const Footer = () => {
    return (
        <footer className="w-full mt-auto">
            <div className=' flex items-center justify-between px-50 py-2 bg-[#2a2a2a]'>
                <Link to="/copyright-policy"><span className='text-white relative after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'>Copyright Policy</span></Link>
                <Link to="/privacy-policy"><span className='text-white relative after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'>Privacy Policy</span></Link>
                <Link to="/hyperlink-policy"><span className='text-white relative after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'>Hyperlink Policy</span></Link>
                <Link to="/terms-and-conditions"><span className='text-white relative after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'>Terms & Conditions</span></Link>
                <Link to="/contact-us"><span className='text-white relative after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'>Contact Us</span></Link>
            </div>

            <div className=" bg-black text-amber-50 p-5">
                <div className='flex flex-col items-center justify-center gap-1'>
                    <p>Content owned and managed by <a href="https://cc.puchd.ac.in/" target="_blank"> <span className="text-blue-400"> Dr. A.P.J. Abdul Kalam Computer Centre, Panjab University, Chandigarh, India.</span></a></p>
                    <p>Last updated: {last_updated}  </p>
                    <p>Copyrights &copy; {new Date().getFullYear()}, All rights reserved with UIET, Panjab University, Chandigarh.</p>
                </div>

                <div className='flex items-center justify-center gap-10'>
                    <a href="https://s3waas.gov.in/" target="_blank"><img src={assets.swaas} className='w-30'/></a>
                    <a href="https://www.nic.gov.in/" target="_blank"><img src={assets.nic_logo} className='w-30'/></a>
                    <a href="https://www.digitalindia.gov.in/" target="_blank"><img src={assets.digital_india} className='w-30'/></a>
                </div>
            </div>
        </footer>
    )
}

export default Footer;