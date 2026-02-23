--
-- PostgreSQL database cluster dump
--

\restrict uKPgxaTBUmDvi5rf6D9jgI6paJhshxkfiDSETY5GcfTNTDMq8mkav7mRPyrcDvf

SET default_transaction_read_only = off;

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- Roles
--

-- CREATE ROLE postgres;
-- ALTER ROLE postgres WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS PASSWORD 'SCRAM-SHA-256$4096:r+gEVN22Aq2y1xQrkyF5jQ==$EL7gkdpDrnIwbmXmLTE1E5J+Gvc58eIArZmFpBZgKUo=:RNT/lAs/4USZRf0NaaR4Ta9kNQkSeTz8XNEBPWAFLlA=';
CREATE ROLE superuser;
ALTER ROLE superuser WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN NOREPLICATION BYPASSRLS PASSWORD 'SCRAM-SHA-256$4096:Ea9/NSjte60+yYDRhfamlw==$9J3PRw67Qs+6qB+TsgJTS62pQQakrI60F5zG34HxyRc=:LWx0Iz8VyOGtdEq8zaiM2SYxvaIoTnkKjQLVWPCB0R0=';
CREATE ROLE user123;
ALTER ROLE user123 WITH NOSUPERUSER INHERIT NOCREATEROLE NOCREATEDB LOGIN NOREPLICATION NOBYPASSRLS PASSWORD 'SCRAM-SHA-256$4096:6Kdx8lmMqa/mgu40tppN1g==$VzCKQGxLesK8nKT3m9ItSkpMnYhmQBW/MH2N2UvHbAE=:aqnenxceiOWzrCbUcdyrzEvpisSFn6QZW7WgO+y7ImQ=';

--
-- User Configurations
--








\unrestrict uKPgxaTBUmDvi5rf6D9jgI6paJhshxkfiDSETY5GcfTNTDMq8mkav7mRPyrcDvf

--
-- Databases
--

--
-- Database "template1" dump
--

\connect template1

--
-- PostgreSQL database dump
--

\restrict ZdZqWlFnb19f9ZSN8hRMaBzt1asE9ePvXhTSim22mPbTgUOeY8hF5yX8mQ3skHz

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- PostgreSQL database dump complete
--

\unrestrict ZdZqWlFnb19f9ZSN8hRMaBzt1asE9ePvXhTSim22mPbTgUOeY8hF5yX8mQ3skHz

--
-- Database "postgres" dump
--

\connect postgres

--
-- PostgreSQL database dump
--

\restrict vOEfbpP6Ee9IoLNoKEaUKozFX6e9HsHoFpkwiqcfywTQWKyDIt8XZoZLp1k1lVN

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- PostgreSQL database dump complete
--

\unrestrict vOEfbpP6Ee9IoLNoKEaUKozFX6e9HsHoFpkwiqcfywTQWKyDIt8XZoZLp1k1lVN

--
-- Database "timemanager_db" dump
--

--
-- PostgreSQL database dump
--

\restrict KALZUchnEZUBTeBhiyBig1EWphQ2HdKEUyQpOXBCqwvFZZPRrCi0D7HpYoQloeT

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: timemanager_db; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE timemanager_db WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'French_France.1252';


ALTER DATABASE timemanager_db OWNER TO postgres;

\unrestrict KALZUchnEZUBTeBhiyBig1EWphQ2HdKEUyQpOXBCqwvFZZPRrCi0D7HpYoQloeT
\connect timemanager_db
\restrict KALZUchnEZUBTeBhiyBig1EWphQ2HdKEUyQpOXBCqwvFZZPRrCi0D7HpYoQloeT

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_users_role AS ENUM (
    'admin',
    'manager',
    'employee'
);


ALTER TYPE public.enum_users_role OWNER TO postgres;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: clocks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clocks (
    id integer NOT NULL,
    user_id integer NOT NULL,
    clock_in time without time zone NOT NULL,
    clock_out time without time zone,
    worked_hours numeric(5,2),
    date date NOT NULL
);


ALTER TABLE public.clocks OWNER TO postgres;

--
-- Name: clocks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.clocks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.clocks_id_seq OWNER TO postgres;

--
-- Name: clocks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.clocks_id_seq OWNED BY public.clocks.id;


--
-- Name: teams; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.teams (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description character varying(200),
    manager_id integer NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.teams OWNER TO postgres;

--
-- Name: teams_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.teams_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.teams_id_seq OWNER TO postgres;

--
-- Name: teams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.teams_id_seq OWNED BY public.teams.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    phone_number character varying(20),
    password_hash character varying(255) NOT NULL,
    role character varying(255) DEFAULT 'employee'::character varying NOT NULL,
    team_id integer,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    expected_clock_in time without time zone NOT NULL,
    expected_clock_out time without time zone NOT NULL,
    is_approved boolean DEFAULT false NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY (ARRAY[('employee'::character varying)::text, ('manager'::character varying)::text, ('admin'::character varying)::text])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: clocks id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clocks ALTER COLUMN id SET DEFAULT nextval('public.clocks_id_seq'::regclass);


--
-- Name: teams id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.teams ALTER COLUMN id SET DEFAULT nextval('public.teams_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: clocks; Type: TABLE DATA; Schema: public; Owner: postgres
--

-- Nouvelles entrées pour la table clocks (Semaine du 5 au 9 Janvier 2026)

-- Import avec IDs fixes
COPY public.clocks (id, user_id, clock_in, clock_out, worked_hours, date) FROM stdin;
4	2	08:00:00	16:00:00	8.00	2026-01-05
5	4	09:05:00	17:05:00	8.00	2026-01-05
6	5	08:55:00	17:30:00	8.58	2026-01-05
7	2	07:55:00	16:15:00	8.33	2026-01-06
8	4	09:00:00	17:00:00	8.00	2026-01-06
9	5	09:00:00	17:00:00	8.00	2026-01-06
10	2	08:05:00	15:55:00	7.83	2026-01-07
11	4	08:58:00	17:02:00	8.06	2026-01-07
12	5	09:15:00	18:00:00	8.75	2026-01-07
13	2	08:00:00	16:00:00	8.00	2026-01-08
14	4	09:00:00	17:00:00	8.00	2026-01-08
15	5	09:00:00	12:00:00	3.00	2026-01-08
16	2	07:50:00	15:30:00	7.66	2026-01-09
17	4	09:10:00	17:10:00	8.00	2026-01-09
18	5	08:45:00	16:45:00	8.00	2026-01-09
\.

--
-- Data for Name: teams; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.teams (id, name, description, manager_id, created_at, updated_at) FROM stdin;
1	Dev Team	Main software development team	1	2025-10-07 00:00:00+00	2025-10-07 00:00:00+00
2	testV2	desctiption de test	2	2025-10-08 14:37:36.18578+00	2025-10-08 14:44:34.932038+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, first_name, last_name, email, phone_number, password_hash, role, team_id, created_at, updated_at, expected_clock_in, expected_clock_out, is_approved) FROM stdin;
1	Jean	Dupont	jean.dupont@example.com	0601020304	$2b$10$abcde12345hashedpassword	admin	1	2025-10-13 08:00:00+00	2025-10-13 08:00:00+00	08:00:00	16:00:00	t
2	Marie	Martin	marie.martin@example.com	0605060708	$2b$10$fghij67890hashedpassword	manager	1	2025-10-13 08:15:00+00	2025-10-13 08:15:00+00	08:00:00	16:00:00	t
3	Pierre	Lefevre	pierre.lefevre@example.com	0608091011	$2b$10$klmno24680hashedpassword	employee	1	2025-10-13 08:30:00+00	2025-10-13 08:30:00+00	08:00:00	16:00:00	f
4	Sophie	Roux	sophie.roux@example.com	0612131415	$2b$10$pqrst13579hashedpassword	employee	2	2025-10-13 09:00:00+00	2025-10-13 09:00:00+00	09:00:00	17:00:00	t
5	Luc	Bernard	luc.bernard@example.com	0616171819	$2b$10$uvwxy98765hashedpassword	manager	2	2025-10-13 09:10:00+00	2025-10-13 09:10:00+00	09:00:00	17:00:00	t
7	michel	admin	admin@admin.fr	\N	$2b$10$xOh/0BIBGusqAOu35st9Ye2NhtxSydHwepMf1FQ7RcULYcsd5xfcu	admin	\N	2025-10-16 08:04:01.343+00	2025-10-16 08:04:01.345+00	00:00:00	00:00:00	f
\.


--
-- Name: clocks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.clocks_id_seq', (SELECT MAX(id) FROM public.clocks), true);


--
-- Name: teams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.teams_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: clocks clocks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clocks
    ADD CONSTRAINT clocks_pkey PRIMARY KEY (id);


--
-- Name: teams teams_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: clocks clocks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clocks
    ADD CONSTRAINT clocks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: teams teams_manager_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.users(id) ON UPDATE CASCADE;


--
-- Name: users users_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: DATABASE timemanager_db; Type: ACL; Schema: -; Owner: postgres
--

GRANT ALL ON DATABASE timemanager_db TO user123;


--
-- PostgreSQL database dump complete
--

\unrestrict KALZUchnEZUBTeBhiyBig1EWphQ2HdKEUyQpOXBCqwvFZZPRrCi0D7HpYoQloeT

--
-- PostgreSQL database cluster dump complete
--

