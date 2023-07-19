import NoticeAndCirculars from "../components/NoticeAndCirculars";
import TestFee from "../components/TestFee";

const Home = () => {
    return (
        <div className="px-20 py-10">

            <div className="flex items-center justify-center">
                <h2 className="text-2xl text-[#14275E] font-bold">WELCOME</h2>
            </div>

            <hr className="w-full border-t border-gray-300 my-4" />
                <NoticeAndCirculars />
            <hr className="w-full border-t border-gray-300 my-4" />

            <h2 className="text-2xl mb-5 space-y-3">Steps to follow :</h2>
            <ul className="list-disc pl-6 mb-5">
                <li>Register Online. <span className="text-red-500">[Last date for registration: June 09, 2023]</span></li>
                <li>Note down your Login ID and Password.</li>
                <li>Login to your account to pay the fee online. <span className="text-red-500">[Last date for submission of fee: June 12, 2023]</span></li>
                <li>After successful payment, upload your scanned passport-size photograph and signature, fill in the other important information, and click Save and Confirm. (Once you confirm the form, you will not be allowed to change any information in the form). <span className="text-red-500">[Last date for completion of form: June 14, 2023]</span></li>
                <li>Download your Admit Card after June 19, 2023.</li>
            </ul>

            <h2 className="text-xl mb-2">For admission to:</h2>
            <ol className="list-decimal pl-6 space-y-3 mb-5">
                <li>
                    Institutes governed by the Reservation Rules of Panjab University, Chandigarh
                    <ul className="list-disc pl-6 mt-2 space-y-1">
                        <li>University Institute of Engineering & Technology, Chandigarh.</li>
                        <li>Dr. S.S. Bhatnagar University Institute of Chemical Engineering and Technology, Chandigarh.</li>
                        <li>University Institute of Engineering & Technology, Panjab University Swami Sarvanand Giri Regional Centre, Hoshiarpur.</li>
                    </ul>
                </li>
                <li>
                    Institutes governed by the Reservation Rules of Chandigarh Administration
                    <ul className="list-disc pl-6 mt-2 space-y-1">
                        <li>Chandigarh College of Engineering & Technology (Degree Wing), Sector 26, Chandigarh.</li>
                    </ul>
                </li>
            </ol>

            <h2 className="text-xl text-red-500 font-semibold"><span className="underline">Note</span>:</h2>
            <br/>
            <ul className="list-disc pl-6 space-y-2">
                <li>The fee for the Entrance Test once paid shall not be refunded.</li>
                <li>Once the candidate has submitted the online Entrance Test form, any change in the form including category once marked shall not be allowed.</li>
                <li>If more than 24 Hrs. have passed after depositing the fee in bank and your journal number is not confirmed, write to puleet@pu.ac.in with scanned copy of bankslip.</li>
                <li>Candidate availing concession in the fee under category SC/ST/PwD OR Class B/C Regular Employee of PU must send the copy of printout of their Entrance Test Form along with Category Certificate / Performa for claiming 50% concession for P.U. Regular Employees (“B”and “C” Class) duly signed by Head/Chairperson to Assistant Registrar, CET Cell, Aruna Ranjit Chandra Hall, Panjab University, Chandigarh-160014 by registered post/speed post or by hand on or before 16-06-2023 upto 4:00 p.m.</li>
                <li>Mere login id creation OR deposit of fee does not mean that candidate has completed his/her online application form. Incomplete form leads to cancellation of candidature. Any request for completion of form after due date will not be entertained at all.</li>
            </ul>
            <br/>

            <div>
                <h2 className="text-2xl mb-5">Entrance Test Fee [Non-Refundable/ Non-Transferable] :</h2>
                <div className="px-5 pb-5">
                    <TestFee />
                </div>
            </div>
        </div>
    )
}

export default Home; 