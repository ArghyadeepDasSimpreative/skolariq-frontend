// components/SwiperCarousel.jsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';

const SwiperCarousel = ({ items = [], renderItem, slidesPerView = 3 }) => {
    return (
        <div className="w-[calc(100vw-320px)]">
            <Swiper
                spaceBetween={0}
                slidesPerView={slidesPerView}
                navigation
                pagination={{ clickable: true }}
                modules={[Navigation, Pagination]}
                breakpoints={{
                    320: { slidesPerView: 1 },
                    640: { slidesPerView: 2 },
                    1024: { slidesPerView },
                }}
            >
                {items.map((item, index) => (
                    <SwiperSlide key={index} style={{padding: '15px'}}>
                        {renderItem(item, index)}
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>

    );
};

export default SwiperCarousel;
