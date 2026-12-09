import errorImage from "../assets/error.png"

export default function ErrorComponent({message}) {

    const handlePageReload = () => {
        window.location.reload();
    }

  return (
    <div className='w-full min-h-[80vh] flex flex-col justify-center items-center'>
        <p className='font-semibold text-2xl'>Ooops! Something went wrong</p>
        <img src={errorImage} className="my-3 h-[40vh] w-[400px]" />
        <p className='font-semibold text-red-600 bg-red-100 rounded-md p-3 text-2xl my-3'>{message}</p>
        <button className='border-none rounded-md bg-blue-800 p-3 text-white cursor-pointer hover:bg-blue-600 transition-all duration-300 mt-4' onClick={handlePageReload}>Reload Page</button>
    </div>
  )
}
