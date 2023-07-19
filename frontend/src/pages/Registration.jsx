import { Link } from "react-router-dom";

const Registration = () => {
    return (
        <div className="space-y-5 px-10 py-5">
            <h2 className="text-2xl font-semibold">STEPS OF REGISTRATION</h2>

            {/* STEP I */}
            <div className="space-y-3">
                <h3 className="text-xl font-bold text-[#14275E]">STEP I</h3>

                <p className="text-red-500">Please read the instructions and eligibility criteria carefully before registration and before depositing your application fee.</p>

                <ol className="list-decimal pl-6 space-y-2">
                    <li>Enter your name exactly as mentioned in your Matriculation (10th Class) certificate.</li>
                    <li>Select your Date of Birth using the date picker.</li>
                    <li>Enter your correct email ID.</li>
                    <li>Enter your 10th Class Roll Number.</li>
                    <li>Select your 10th Class Board from the drop-down menu.</li>
                    <li>Select your 10th Class Passing Year from the drop-down menu.</li>
                    <li>Enter your Mobile Number.</li>
                    <li>Select your category, if other than General.</li>
                    <li>Indicate whether you or either of your parents is a regular Class B or Class C employee of Panjab University.</li>
                    <li>Select the Centre for the Entrance Test.</li>
                    <li>Click on the Submit button to save your details.</li>
                    <li>Carefully note your Application Number, Login ID, and Password. (Login ID and Password are case-sensitive.)</li>
                    <li>Log in to your account to pay the application fee online.</li>
                </ol>
            </div>

            {/* STEP II */}
            <div className="space-y-3">
                <h3 className="text-xl font-bold text-[#14275E]">STEP II</h3>

                <p className="text-red-500">After depositing your application fee:</p>

                <ol className="list-decimal pl-6 space-y-2">
                    <li>Log in using your Login ID and Password.</li>
                    <li>Click on the "Click Here to Complete" link to upload your scanned photograph, signature, and other required information.</li>
                    <li>After submitting the information, carefully review and confirm your application form.</li>
                    <li>Unconfirmed and incomplete application forms will not be considered.</li>
                    <li>Take a printout of your application form after submitting all the required information.</li>
                </ol>
            </div>

            <div className="pt-3">
                <p className="font-medium">Now click on Continue to start your registration process with us.</p>
                <div className="flex items-center justify-center mt-5 mb-10">
                    <button className="bg-[#14275E] text-white px-6 py-2 rounded-md w-50 font-medium shadow-md hover:shadow-lg hover:bg-[#1D367A] transition-all duration-200">
                        <Link to="/sign-up">CONTINUE</Link>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Registration;