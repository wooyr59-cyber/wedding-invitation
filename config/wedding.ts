export const weddingConfig = {
  groom: { name: "동우", fullName: "김동우", phone: "010-0000-0000" },
  bride: { name: "유림", fullName: "우유림", phone: "010-0000-0000" },
  date: { year: 2027, month: 6, day: 12, dayName: "SAT", time: "PM 2:30" },
  venue: {
    name: "소풍컨벤션웨딩",
    hall: "7층 베일리홀",
    address: "경기 부천시 원미구 송내대로 239",
    latitude: 37.50414978664142,
    longitude: 126.75671964248862
  },
  story: [
    {
      id: 1,
      image: "/images/story-1.jpg",
      caption: "첫 데이트",
      date: "2024. 01. 16",
      content: "케이크는 무슨 맛이었는지 잘 기억 안 나요.\n둘 다 집에 가기 아쉬워서 평소에 잘 마시지도 않은 커피를\n한잔씩 괜히 더 시킨 기억뿐...ㅎㅎ"
    },
    {
      id: 2,
      image: "/images/story-2.jpg",
      caption: "두 번째 계절",
      date: "2024. 05. 04",
      content: "함께 걷던 길과 웃음소리가 오래 남았던 하루."
    },
    {
      id: 3,
      image: "/images/story-3.jpg",
      caption: "여름 바다",
      date: "2024. 08. 11",
      content: "파도 소리 들으며 앞으로의 이야기를 나누던 순간."
    },
    {
      id: 4,
      image: "/images/story-4.jpg",
      caption: "가을 산책",
      date: "2024. 10. 27",
      content: "바쁜 일상 속에서도 서로의 안부를 가장 먼저 챙기던 날."
    },
    {
      id: 5,
      image: "/images/story-5.jpg",
      caption: "겨울 약속",
      date: "2025. 12. 25",
      content: "이 마음 그대로 평생을 함께하기로 약속한 날."
    },
    {
      id: 6,
      image: "/images/story-6.jpg",
      caption: "우리가 결혼합니다",
      date: "2027. 06. 12",
      content: "소중한 분들을 모시고 저희의 새로운 시작을 함께하려 합니다."
    }
  ],
  family: {
    groom: [
      { relation: "父", label: "아버지", name: "김아버지", phone: "010-0000-0000", bank: "국민은행", account: "000000-00-000000", kakaoPayUrl: "" },
      { relation: "母", label: "어머니", name: "이 어머니", phone: "010-0000-0000", bank: "신한은행", account: "000-000-000000", kakaoPayUrl: "" },
      { relation: "新郎", label: "신랑", name: "김동우", phone: "010-0000-0000", bank: "국민은행", account: "000000-00-000000", kakaoPayUrl: "" }
    ],
    bride: [
      { relation: "父", label: "아버지", name: "우아버지", phone: "010-0000-0000", bank: "국민은행", account: "000000-00-000000", kakaoPayUrl: "" },
      { relation: "母", label: "어머니", name: "최 어머니", phone: "010-0000-0000", bank: "신한은행", account: "000-000-000000", kakaoPayUrl: "" },
      { relation: "新婦", label: "신부", name: "우유림", phone: "010-0000-0000", bank: "신한은행", account: "000-000-000000", kakaoPayUrl: "" }
    ]
  }
};