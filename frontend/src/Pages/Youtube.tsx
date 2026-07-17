import axios from "axios";
import { useEffect, useState } from "react";
import CardComponent from "../components/Card";


const API_URL = import.meta.env.VITE_BACKEND_API_URL


interface ContentItem {
  _id: string
  type: "twitter" | "youtube";
  title: string;
  link: string;
  createdAt: string;
  tags: []
}

function Youtube() {

    const [data, setData] = useState<ContentItem[]>([])

    const [loading, setLoading] = useState(false)


  async function fetData(){

    const token = localStorage.getItem("token")

    try {
      
        setLoading(true)
    const res = await axios.get(`${API_URL}/content/type/youtube`,{
      headers:{
        token
      }
    })

    // console.log(res.data);
    
    // console.log("data :",res.data.contents);
   
     const contents = res.data.contents;

    //    const normalized = contents.map((item:ContentItem ) => ({
    //   ...item,
    //   type: item.type.toLowerCase() 
    // }));

    setData(contents);
    setLoading(false)

    } catch (error) {
      console.error("Error fetching data:", error);
    }finally{
      setLoading(false);
    }
  
  }


  const handleDelete = (id: string) => {
    setData(prev => prev.filter(item => item._id !== id));
};


  useEffect(() => {
    // console.log("mount");
    
    fetData()
  },[])


  return (
      <div className="h-screen ">
  
  <div className="flex lg:col-span-2 xl:col-span-4 flex-wrap gap-10 justify-center  pb-20 mt-10">
  
  
  {
   loading ? (<p className="text-center text-lg font-semibold text-orange-400">Loading...</p>  ) : data.length === 0 ? (
    <h1 className="text-xl font-semibold bg-gradient-to-r from-orange-600 to-orange-400 bg-clip-text text-transparent">
      No content found, you have to create content
    </h1>
  ) : 
  data.reverse()
    .map((item, index) => {
      const cardProps = {
        type: item.type,
        title: item.title,
        link: item.link,
        id:item._id,
        createdAt: item.createdAt,
        tags:item.tags
      }
      return <CardComponent key={index} {...cardProps}
      onDelete={handleDelete} />
    })
    
    }

  
  </div>
  </div>
  
  )
}

export default Youtube
