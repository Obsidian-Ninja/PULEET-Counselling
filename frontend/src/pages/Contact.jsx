import { assets } from "../assets/assets";

const Contact = () => {
    return (
        <div className="px-20 pt-5 pb-10">

            <div className="flex flex-row justify-between items-center">
                <div className="flex-1">
                    <h1 className="text-3xl font-medium">
                        Contact Us for PULEET Admission Inquiries
                    </h1>
                    <br />

                    <p>
                        Welcome to the contact page for PULEET Admission at Panjab University, Chandigarh. We are dedicated to providing comprehensive assistance and guidance to prospective candidates interested in pursuing the Punjab University Lateral Engineering Entrance Test (PULEET) program. Should you have any questions, concerns, or require further information regarding the admission process, our team is here to assist you every step of the way.
                    </p>
                </div>

                <div className="flex-1 flex justify-center">
                    <img
                        src={assets.contact_us}
                        alt="contact-us"
                        className="w-65 object-contain"
                    />
                </div>
            </div>

            <br />

            <h2 className="text-xl font-medium underline">Contact Information</h2>
            <br />

            <h3 className="font-medium">Coordinator, PULEET Admission</h3>
            <h3 className="font-medium">Assistant Registrar, CET Cell</h3>
            <p>Panjab University, Sector 14</p>
            <p>Chandigarh - 160 014</p>
            <p>
                Email: <a href="mailto:puleet@pu.ac.in" className="text-blue-700 hover:underline">puleet@pu.ac.in</a>
            </p>

            <br />

            <p>
                <span className="text-red-500"><strong>Note:</strong></span> To ensure a swift and accurate response to your inquiries, please include the following information in your correspondence:
            </p>
            <br />

            <ul className="list-disc pl-8">
                <li>Your Full Name</li>
                <li>Application Number (if applicable)</li>
                <li>Relevant details pertaining to your query or concern</li>
            </ul>

            <br />

            <h2 className="text-xl font-medium underline">How We Can Assist You</h2>
            <br />

            <p>
                Our dedicated team of professionals is committed to providing prompt and personalized assistance to address all your PULEET admission-related inquiries. Whether you seek clarification on the application process, require information regarding eligibility criteria, or need guidance on important dates and deadlines, we are here to help.
            </p>

            <br />

            <h2 className="text-xl font-medium underline">Submit Your Inquiry</h2>
            <br />

            <p>
                To contact us, please fill out the form provided below with your name, email address, subject, and message. We strive to respond to all inquiries in a timely manner and ensure that you receive the support you need to navigate the PULEET admission process seamlessly.
            </p>

            <br />

            <h2 className="text-xl font-medium underline">Stay Connected</h2>
            <br />

            <p>
                Stay informed about the latest updates, announcements, and news related to PULEET admission by following us on our official social media channels. Connect with us on Facebook, Twitter, and LinkedIn to stay connected with the Panjab University community and receive timely updates regarding admission procedures and important notifications.
            </p>

            <br />

            <p>
                Thank you for considering Panjab University for your academic pursuits. We look forward to assisting you with your PULEET admission inquiries and welcoming you to our esteemed institution.
            </p>

            <br />

            <p>Warm regards,</p>
            <p>Coordinator, PULEET Admission</p>
            <p>Assistant Registrar, CET Cell</p>
            <p>Panjab University, Chandigarh</p>

        </div>
    )
}

export default Contact;