import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  FaArrowLeft,
  FaFileInvoiceDollar,
  FaUser,
  FaCalendarAlt,
  FaCreditCard,
} from "react-icons/fa";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

import {
  getInvoiceById,
} from "../../services/billingService";


export default function InvoiceDetails(){

  const {id}=useParams();

  const navigate=useNavigate();


  const [invoice,setInvoice]=useState(null);

  const [loading,setLoading]=useState(true);



  const fetchInvoice=async()=>{

    try{

      setLoading(true);

      const response=
        await getInvoiceById(id);


      setInvoice(
        response.invoice
      );


    }catch(error){

      console.log(
        "Invoice fetch error",
        error
      );

    }
    finally{

      setLoading(false);

    }

  };


  useEffect(()=>{

    fetchInvoice();

  },[]);



  const formatCurrency=(amount)=>{

    return new Intl.NumberFormat(
      "en-IN",
      {
        style:"currency",
        currency:"INR",
        maximumFractionDigits:0
      }
    ).format(amount || 0);

  };



  const formatDate=(date)=>{

    if(!date)
      return "-";


    return new Date(date)
    .toLocaleDateString(
      "en-IN",
      {
        day:"2-digit",
        month:"short",
        year:"numeric"
      }
    );

  };



  const statusStyle={

    Paid:
    "bg-green-100 text-green-700",

    Pending:
    "bg-yellow-100 text-yellow-700",

    "Partially Paid":
    "bg-blue-100 text-blue-700",

    Overdue:
    "bg-red-100 text-red-700",

    Cancelled:
    "bg-gray-100 text-gray-600"

  };




  if(loading){

    return(

      <DashboardLayout>

        <div className="p-10 text-center">

          Loading invoice...

        </div>

      </DashboardLayout>

    )

  }



  if(!invoice){

    return(

      <DashboardLayout>

        <div className="p-10">

          Invoice not found

        </div>

      </DashboardLayout>

    )

  }



  const outstanding =
    invoice.amount -
    invoice.paidAmount;



return (

<DashboardLayout>


<div className="max-w-5xl mx-auto">


<button

onClick={()=>navigate(-1)}

className="
flex
items-center
gap-2
mb-6
text-blue-600
font-semibold
"

>

<FaArrowLeft/>

Back

</button>




<div
className="
bg-white
rounded-3xl
border
shadow-sm
p-8
"
>


<div
className="
flex
justify-between
items-start
"
>


<div>

<h1
className="
text-3xl
font-bold
text-slate-800
flex
items-center
gap-3
"
>

<FaFileInvoiceDollar/>

Invoice Details

</h1>


<p className="text-slate-500 mt-2">

{invoice.invoiceNumber}

</p>


</div>



<span

className={`
px-4
py-2
rounded-full
font-semibold
${statusStyle[invoice.status]}
`}

>

{invoice.status}

</span>


</div>





<hr className="my-8"/>




<h2
className="
text-xl
font-bold
mb-4
"
>

Patient Information

</h2>


<div
className="
bg-slate-50
rounded-xl
p-5
"
>


<div className="flex gap-3">

<FaUser
className="text-blue-600"
/>


<div>

<h3 className="font-bold">

{invoice.patient?.fullName}

</h3>


<p>

{invoice.patient?.email}

</p>


<p>

{invoice.patient?.phone}

</p>


</div>


</div>


</div>







<h2
className="
text-xl
font-bold
mt-8
mb-4
"
>

Invoice Summary

</h2>



<div
className="
grid
md:grid-cols-2
gap-5
"
>



<div
className="
border
rounded-xl
p-5
"
>

<p className="text-slate-500">

Service

</p>


<h3 className="font-bold text-lg">

{invoice.service}

</h3>


<p>

{invoice.description}

</p>


</div>





<div
className="
border
rounded-xl
p-5
"
>

<p className="text-slate-500">

Invoice Date

</p>


<h3 className="font-bold">

{formatDate(invoice.invoiceDate)}

</h3>


</div>



</div>







<h2
className="
text-xl
font-bold
mt-8
mb-4
"
>

Payment Details

</h2>




<div
className="
grid
md:grid-cols-3
gap-5
"
>


<div className="bg-blue-50 p-5 rounded-xl">

<p>Total Amount</p>

<h2 className="font-bold text-xl">

{formatCurrency(invoice.amount)}

</h2>

</div>




<div className="bg-green-50 p-5 rounded-xl">

<p>Paid</p>

<h2 className="font-bold text-xl">

{formatCurrency(invoice.paidAmount)}

</h2>

</div>





<div className="bg-red-50 p-5 rounded-xl">

<p>Outstanding</p>

<h2 className="font-bold text-xl">

{formatCurrency(outstanding)}

</h2>

</div>


</div>






<div
className="
mt-8
border
rounded-xl
p-5
flex
items-center
gap-3
"
>

<FaCalendarAlt
className="text-blue-600"
/>


Due Date:

<strong>

{formatDate(invoice.dueDate)}

</strong>


</div>




<button

className="
mt-8
w-full
bg-blue-600
hover:bg-blue-700
text-white
py-3
rounded-xl
font-semibold
"

>

Download Invoice PDF

</button>



</div>


</div>


</DashboardLayout>

)

}