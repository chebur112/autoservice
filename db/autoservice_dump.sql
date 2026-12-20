--
-- PostgreSQL database dump
--

\restrict gBsAxuoIuMkduzGu9enBNt7caSgYzKlSi16KVXCdwywMrZIMN7Zf2IdoVOzGjOI

-- Dumped from database version 16.15 (Debian 16.15-1.pgdg13+2)
-- Dumped by pg_dump version 16.15 (Debian 16.15-1.pgdg13+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_booking_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_booking_status AS ENUM (
    'pending',
    'confirmed',
    'rejected',
    'cancelled'
);


--
-- Name: enum_order_status_history_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_order_status_history_status AS ENUM (
    'accepted',
    'diagnostics',
    'approval',
    'in_work',
    'ready',
    'issued',
    'cancelled'
);


--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_users_role AS ENUM (
    'client',
    'receptionist',
    'master',
    'admin'
);


--
-- Name: enum_work_order_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_work_order_status AS ENUM (
    'accepted',
    'diagnostics',
    'approval',
    'in_work',
    'ready',
    'issued',
    'cancelled'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: booking; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.booking (
    id integer NOT NULL,
    user_id integer NOT NULL,
    car_id integer NOT NULL,
    desired_at timestamp with time zone NOT NULL,
    comment text,
    status public.enum_booking_status DEFAULT 'pending'::public.enum_booking_status NOT NULL,
    reject_reason character varying(255),
    created_at timestamp with time zone NOT NULL
);


--
-- Name: booking_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.booking_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: booking_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.booking_id_seq OWNED BY public.booking.id;


--
-- Name: car; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.car (
    id integer NOT NULL,
    user_id integer NOT NULL,
    brand character varying(30) NOT NULL,
    model character varying(30) NOT NULL,
    year smallint NOT NULL,
    plate character varying(15) NOT NULL,
    vin character varying(17)
);


--
-- Name: car_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.car_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: car_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.car_id_seq OWNED BY public.car.id;


--
-- Name: order_part; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_part (
    id integer NOT NULL,
    order_id integer NOT NULL,
    part_id integer NOT NULL,
    quantity integer NOT NULL,
    price numeric(10,2) NOT NULL
);


--
-- Name: order_part_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_part_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_part_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_part_id_seq OWNED BY public.order_part.id;


--
-- Name: order_photo; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_photo (
    id integer NOT NULL,
    order_id integer NOT NULL,
    url character varying(255) NOT NULL,
    uploaded_by integer NOT NULL,
    uploaded_at timestamp with time zone NOT NULL
);


--
-- Name: order_photo_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_photo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_photo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_photo_id_seq OWNED BY public.order_photo.id;


--
-- Name: order_service; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_service (
    id integer NOT NULL,
    order_id integer NOT NULL,
    service_id integer NOT NULL,
    quantity integer NOT NULL,
    price numeric(10,2) NOT NULL
);


--
-- Name: order_service_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_service_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_service_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_service_id_seq OWNED BY public.order_service.id;


--
-- Name: order_status_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_status_history (
    id integer NOT NULL,
    order_id integer NOT NULL,
    status public.enum_order_status_history_status NOT NULL,
    changed_by integer NOT NULL,
    changed_at timestamp with time zone NOT NULL
);


--
-- Name: order_status_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_status_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_status_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_status_history_id_seq OWNED BY public.order_status_history.id;


--
-- Name: part; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.part (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    article character varying(30) NOT NULL,
    price numeric(10,2) NOT NULL,
    count integer DEFAULT 0 NOT NULL,
    url_image character varying(255),
    is_active boolean DEFAULT true NOT NULL
);


--
-- Name: part_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.part_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: part_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.part_id_seq OWNED BY public.part.id;


--
-- Name: service; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    price numeric(10,2) NOT NULL,
    norm_hours numeric(4,1),
    is_active boolean DEFAULT true NOT NULL
);


--
-- Name: service_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.service_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: service_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.service_id_seq OWNED BY public.service.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(150) NOT NULL,
    token_version integer DEFAULT 0 NOT NULL,
    role public.enum_users_role NOT NULL,
    firstname character varying(30) NOT NULL,
    lastname character varying(30) NOT NULL,
    middlename character varying(30),
    phone character varying(20) NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: work_order; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.work_order (
    id integer NOT NULL,
    booking_id integer,
    car_id integer NOT NULL,
    master_id integer NOT NULL,
    created_by integer NOT NULL,
    complaint text NOT NULL,
    mileage integer,
    diagnosis text,
    cancel_reason character varying(255),
    status public.enum_work_order_status DEFAULT 'accepted'::public.enum_work_order_status NOT NULL,
    total numeric(10,2) DEFAULT 0 NOT NULL,
    created_at timestamp with time zone NOT NULL,
    closed_at timestamp with time zone
);


--
-- Name: work_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.work_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: work_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.work_order_id_seq OWNED BY public.work_order.id;


--
-- Name: booking id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking ALTER COLUMN id SET DEFAULT nextval('public.booking_id_seq'::regclass);


--
-- Name: car id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.car ALTER COLUMN id SET DEFAULT nextval('public.car_id_seq'::regclass);


--
-- Name: order_part id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_part ALTER COLUMN id SET DEFAULT nextval('public.order_part_id_seq'::regclass);


--
-- Name: order_photo id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_photo ALTER COLUMN id SET DEFAULT nextval('public.order_photo_id_seq'::regclass);


--
-- Name: order_service id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_service ALTER COLUMN id SET DEFAULT nextval('public.order_service_id_seq'::regclass);


--
-- Name: order_status_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history ALTER COLUMN id SET DEFAULT nextval('public.order_status_history_id_seq'::regclass);


--
-- Name: part id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.part ALTER COLUMN id SET DEFAULT nextval('public.part_id_seq'::regclass);


--
-- Name: service id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service ALTER COLUMN id SET DEFAULT nextval('public.service_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: work_order id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order ALTER COLUMN id SET DEFAULT nextval('public.work_order_id_seq'::regclass);


--
-- Data for Name: booking; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.booking (id, user_id, car_id, desired_at, comment, status, reject_reason, created_at) FROM stdin;
1	6	4	2026-12-11 00:15:57.951+00	Хочу заменить летнюю резину на зимнюю	pending	\N	2026-11-11 00:15:57.951+00
2	7	5	2026-11-07 00:15:57.955+00	Нужно посмотреть кондиционер	rejected	Услуга временно не оказывается	2026-11-05 00:15:57.955+00
3	5	1	2026-11-10 00:15:57.957+00	Шумит двигатель после запуска	confirmed	\N	2026-11-09 00:15:57.957+00
\.


--
-- Data for Name: car; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.car (id, user_id, brand, model, year, plate, vin) FROM stdin;
1	5	Toyota	Camry	2018	А123ВС38	JTNBE40K503123456
2	5	Lada	Vesta	2021	В456ЕК38	XTAGFK110M1234567
3	6	Hyundai	Solaris	2019	Е789КМ38	Z94CT41DBKR123456
4	6	Kia	Rio	2020	К012МН38	\N
5	7	Skoda	Octavia	2017	М345НО38	XW8AN2NE7HH123456
\.


--
-- Data for Name: order_part; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_part (id, order_id, part_id, quantity, price) FROM stdin;
1	2	5	1	2890.90
2	3	1	1	3200.00
3	3	2	1	650.50
4	3	3	1	890.00
5	4	8	4	480.25
6	5	9	2	5600.00
7	6	10	1	3200.00
8	6	11	1	1800.00
9	7	12	1	7900.00
\.


--
-- Data for Name: order_photo; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_photo (id, order_id, url, uploaded_by, uploaded_at) FROM stdin;
1	2	/uploads/orders/seed-brake-pads.jpg	3	2026-11-09 03:15:57.963+00
2	5	/uploads/orders/seed-shock-absorber.jpg	4	2026-11-04 03:15:58.005+00
\.


--
-- Data for Name: order_service; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_service (id, order_id, service_id, quantity, price) FROM stdin;
1	2	4	1	1800.00
2	3	2	1	900.00
3	3	3	1	300.00
4	3	7	1	250.00
5	4	1	1	1500.00
6	4	6	1	1200.00
7	5	8	2	2750.50
8	5	9	1	2500.00
9	6	10	1	6000.00
10	7	1	1	1500.00
\.


--
-- Data for Name: order_status_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_status_history (id, order_id, status, changed_by, changed_at) FROM stdin;
1	1	accepted	2	2026-11-10 00:15:57.959+00
2	2	accepted	2	2026-11-09 00:15:57.963+00
3	2	diagnostics	3	2026-11-09 03:15:57.963+00
4	3	accepted	2	2026-11-08 00:15:57.977+00
5	3	diagnostics	4	2026-11-08 03:15:57.977+00
6	3	approval	4	2026-11-08 06:15:57.977+00
7	4	accepted	1	2026-11-06 00:15:57.993+00
8	4	diagnostics	3	2026-11-06 03:15:57.993+00
9	4	approval	3	2026-11-06 06:15:57.993+00
10	4	in_work	6	2026-11-06 09:15:57.993+00
11	5	accepted	2	2026-11-04 00:15:58.005+00
12	5	diagnostics	4	2026-11-04 03:15:58.005+00
13	5	approval	4	2026-11-04 06:15:58.005+00
14	5	in_work	7	2026-11-04 09:15:58.005+00
15	5	ready	4	2026-11-04 12:15:58.005+00
16	6	accepted	2	2026-10-12 00:15:58.02+00
17	6	diagnostics	3	2026-10-12 03:15:58.02+00
18	6	approval	3	2026-10-12 06:15:58.02+00
19	6	in_work	5	2026-10-12 09:15:58.02+00
20	6	ready	3	2026-10-12 12:15:58.02+00
21	6	issued	2	2026-10-12 15:15:58.02+00
22	7	accepted	2	2026-11-01 00:15:58.036+00
23	7	diagnostics	4	2026-11-01 03:15:58.036+00
24	7	approval	4	2026-11-01 06:15:58.036+00
25	7	cancelled	6	2026-11-01 09:15:58.036+00
\.


--
-- Data for Name: part; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.part (id, name, article, price, count, url_image, is_active) FROM stdin;
4	Салонный фильтр	FLT-CAB-01	720.00	12	/uploads/parts/seed-FLT-CAB-01.jpg	t
6	Колодки тормозные задние	BRK-RR-01	2340.00	8	/uploads/parts/seed-BRK-RR-01.jpg	t
7	Диск тормозной передний	BRK-DSC-01	4100.00	6	/uploads/parts/seed-BRK-DSC-01.jpg	t
12	Аккумулятор 60 А·ч	BAT-60	7900.00	3	/uploads/parts/seed-BAT-60.jpg	t
13	Лампа H7	LMP-H7	390.00	25	/uploads/parts/seed-LMP-H7.jpg	t
14	Щётка стеклоочистителя	WPR-01	850.00	18	/uploads/parts/seed-WPR-01.jpg	t
15	Антифриз G12, 5 л	CLT-G12-5	1450.00	0	/uploads/parts/seed-CLT-G12-5.jpg	t
16	Рычаг подвески передний	ARM-FR-01	6200.00	0	/uploads/parts/seed-ARM-FR-01.jpg	t
17	Масло трансмиссионное 75W-90	OIL-75W90	1250.00	7	/uploads/parts/seed-OIL-75W90.jpg	f
18	Лампа H4 (снята с продажи)	LMP-H4	310.00	0	/uploads/parts/seed-LMP-H4.jpg	f
5	Колодки тормозные передние	BRK-FR-01	2890.90	9	/uploads/parts/seed-BRK-FR-01.jpg	t
1	Масло моторное 5W-30, 4 л	OIL-5W30-4	3200.00	19	/uploads/parts/seed-OIL-5W30-4.jpg	t
2	Масляный фильтр	FLT-OIL-01	650.50	29	/uploads/parts/seed-FLT-OIL-01.jpg	t
3	Воздушный фильтр	FLT-AIR-01	890.00	14	/uploads/parts/seed-FLT-AIR-01.jpg	t
8	Свеча зажигания	SPK-01	480.25	36	/uploads/parts/seed-SPK-01.jpg	t
9	Амортизатор передний	SHK-FR-01	5600.00	2	/uploads/parts/seed-SHK-FR-01.jpg	t
10	Ремень ГРМ	TMG-BLT-01	3450.00	4	/uploads/parts/seed-TMG-BLT-01.jpg	t
11	Ролик натяжной ГРМ	TMG-RLR-01	1950.00	4	/uploads/parts/seed-TMG-RLR-01.jpg	t
\.


--
-- Data for Name: service; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.service (id, name, price, norm_hours, is_active) FROM stdin;
1	Компьютерная диагностика	1500.00	0.5	t
2	Замена моторного масла	900.00	0.5	t
3	Замена масляного фильтра	300.00	0.2	t
4	Замена передних тормозных колодок	1800.00	1.0	t
5	Замена задних тормозных колодок	2200.00	1.2	t
6	Замена свечей зажигания	1200.00	0.7	t
7	Замена воздушного фильтра	250.00	0.1	t
8	Замена амортизатора	2750.50	1.5	t
9	Развал-схождение	2500.00	1.0	t
10	Замена ремня ГРМ	6500.00	3.5	t
11	Шиномонтаж (1 колесо)	600.00	0.3	t
12	Заправка кондиционера	3000.00	\N	f
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, password, token_version, role, firstname, lastname, middlename, phone) FROM stdin;
1	admin	$2b$10$6YgX.B.0MNCDk7MbtJhW8Oh5cRtYNkXUl7046pMwmd4FM/oexMY5.	0	admin	Алексей	Смирнов	Иванович	+79140000001
2	receptionist	$2b$10$y9kO96EWSfDwNRTkAnYer.LJldQ7IKZxLXSmCHxnFAszpeK24.GbC	0	receptionist	Ольга	Петрова	Сергеевна	+79140000002
3	master1	$2b$10$oGd5UWA.YYhG8uWRajFj3OpQuxZV0/KEUXZNBy0iX/VI5MmQ6tc/G	0	master	Игорь	Кузнецов	Павлович	+79140000003
4	master2	$2b$10$sSfpIIQs.ewxlzlBXT7q.edUOOWNokFiRG8jQwx1bYsyY7sYixTom	0	master	Денис	Волков	\N	+79140000004
5	client1	$2b$10$oQMerwAjG036rswOSMkfKerwT21rbEX019hnsAjUzvRmT5FsdW7hS	0	client	Мария	Соколова	Андреевна	+79140000005
6	client2	$2b$10$VLxNVf0Ktxx8NJz3Ey6B2.JdLDhCNxw6GI0Wh5ym.46n8WFa63J5a	0	client	Николай	Попов	Викторович	+79140000006
7	client3	$2b$10$gKTY..m6P0W8kIdKMYfsdudXcdxhvk.ogYhGM5rNV2cN5wXSaEQ3.	0	client	Анна	Лебедева	\N	+79140000007
\.


--
-- Data for Name: work_order; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.work_order (id, booking_id, car_id, master_id, created_by, complaint, mileage, diagnosis, cancel_reason, status, total, created_at, closed_at) FROM stdin;
1	3	1	3	2	Посторонний шум в двигателе на холодную	84500	\N	\N	accepted	0.00	2026-11-10 00:15:57.959+00	\N
2	\N	2	3	2	Скрип при торможении	41200	\N	\N	diagnostics	4690.90	2026-11-09 00:15:57.963+00	\N
3	\N	3	4	2	Плановое ТО, замена масла и фильтров	60150	Подошёл срок планового ТО: масло потемнело, воздушный фильтр забит. Рекомендуем замену масла и обоих фильтров.	\N	approval	6190.50	2026-11-08 00:15:57.977+00	\N
4	\N	4	3	1	Двигатель троит, плавают обороты	72300	Пропуски зажигания во втором цилиндре, свечи с нагаром. Нужна замена комплекта свечей.	\N	in_work	4621.00	2026-11-06 00:15:57.993+00	\N
5	\N	5	4	2	Стук в передней подвеске	118900	Оба передних амортизатора потекли, на неровностях слышен стук. Замена пары и развал-схождение.	\N	ready	19201.00	2026-11-04 00:15:58.005+00	\N
6	\N	1	3	2	Замена ремня ГРМ по регламенту	120400	Пробег ремня ГРМ 120 тыс. км, на ремне трещины. Замена ремня и натяжного ролика.	\N	issued	11000.00	2026-10-12 00:15:58.02+00	2026-10-12 15:15:58.02+00
7	\N	3	4	2	Замена аккумулятора	60900	Аккумулятор не держит заряд, остаточная ёмкость около 40 %. Рекомендуем замену.	Клиент отказался: решил заменить аккумулятор самостоятельно	cancelled	9400.00	2026-11-01 00:15:58.036+00	\N
\.


--
-- Name: booking_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.booking_id_seq', 3, true);


--
-- Name: car_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.car_id_seq', 5, true);


--
-- Name: order_part_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_part_id_seq', 9, true);


--
-- Name: order_photo_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_photo_id_seq', 2, true);


--
-- Name: order_service_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_service_id_seq', 10, true);


--
-- Name: order_status_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_status_history_id_seq', 25, true);


--
-- Name: part_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.part_id_seq', 18, true);


--
-- Name: service_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.service_id_seq', 12, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: work_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.work_order_id_seq', 7, true);


--
-- Name: booking booking_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_pkey PRIMARY KEY (id);


--
-- Name: car car_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.car
    ADD CONSTRAINT car_pkey PRIMARY KEY (id);


--
-- Name: car car_plate_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.car
    ADD CONSTRAINT car_plate_key UNIQUE (plate);


--
-- Name: order_part order_part_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_part
    ADD CONSTRAINT order_part_pkey PRIMARY KEY (id);


--
-- Name: order_photo order_photo_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_photo
    ADD CONSTRAINT order_photo_pkey PRIMARY KEY (id);


--
-- Name: order_service order_service_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_service
    ADD CONSTRAINT order_service_pkey PRIMARY KEY (id);


--
-- Name: order_status_history order_status_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_pkey PRIMARY KEY (id);


--
-- Name: part part_article_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.part
    ADD CONSTRAINT part_article_key UNIQUE (article);


--
-- Name: part part_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.part
    ADD CONSTRAINT part_pkey PRIMARY KEY (id);


--
-- Name: service service_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_name_key UNIQUE (name);


--
-- Name: service service_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: work_order work_order_booking_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_booking_id_key UNIQUE (booking_id);


--
-- Name: work_order work_order_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_pkey PRIMARY KEY (id);


--
-- Name: order_part_order_id_part_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX order_part_order_id_part_id ON public.order_part USING btree (order_id, part_id);


--
-- Name: order_service_order_id_service_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX order_service_order_id_service_id ON public.order_service USING btree (order_id, service_id);


--
-- Name: booking booking_car_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_car_id_fkey FOREIGN KEY (car_id) REFERENCES public.car(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: booking booking_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: car car_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.car
    ADD CONSTRAINT car_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_part order_part_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_part
    ADD CONSTRAINT order_part_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.work_order(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: order_part order_part_part_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_part
    ADD CONSTRAINT order_part_part_id_fkey FOREIGN KEY (part_id) REFERENCES public.part(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_photo order_photo_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_photo
    ADD CONSTRAINT order_photo_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.work_order(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: order_photo order_photo_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_photo
    ADD CONSTRAINT order_photo_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_service order_service_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_service
    ADD CONSTRAINT order_service_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.work_order(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: order_service order_service_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_service
    ADD CONSTRAINT order_service_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.service(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_status_history order_status_history_changed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_status_history order_status_history_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.work_order(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: work_order work_order_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.booking(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: work_order work_order_car_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_car_id_fkey FOREIGN KEY (car_id) REFERENCES public.car(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: work_order work_order_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: work_order work_order_master_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.work_order
    ADD CONSTRAINT work_order_master_id_fkey FOREIGN KEY (master_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict gBsAxuoIuMkduzGu9enBNt7caSgYzKlSi16KVXCdwywMrZIMN7Zf2IdoVOzGjOI

