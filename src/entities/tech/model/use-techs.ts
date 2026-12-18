import type { Tech } from "./types";
import Airflow from "../assets/airflow.svg";
import Airbyte from "../assets/airbyte.webp";
import Dbt from "../assets/dbt.svg";
import BigQuery from "../assets/bigquery.svg";
import Postgres from "../assets/postgresql.webp";
import DataLake from "../assets/datalake.webp";
import Python from "../assets/python.svg";
import Go from "../assets/go.svg";
import Nest from "../assets/nestjs.svg";
import Next from "../assets/nextjs.svg";
import Typescript from "../assets/typescript.svg";
import React from "../assets/react.svg";
import Vue from "../assets/vue.webp";
import Laravel from "../assets/laravel.webp";
import Mysql from "../assets/mysql.webp";
import Dotnet from "../assets/dotnet.svg";

export const useTechs = () => {
	const techs: Tech[] = [
		{
			name: "Apache Airflow",
			badge: "tool",
			image: Airflow,
			important: true,
			caseKey: "airflow",
		},
		{
			name: "Airbyte",
			badge: "tool",
			image: Airbyte,
			important: true,
			caseKey: "airbyte",
		},
		{
			name: "dbt",
			badge: "tool",
			image: Dbt,
			important: true,
			caseKey: "dbt",
		},
		{
			name: "BigQuery",
			badge: "tool",
			image: BigQuery,
			important: true,
			caseKey: "bigquery",
		},
		{
			name: "PostgreSQL",
			badge: "tool",
			image: Postgres,
			important: true,
			caseKey: "postgresql",
		},
		{
			name: "Data Lakes",
			badge: "tool",
			image: DataLake,
			important: true,
			caseKey: "datalakes",
		},
		{
			name: "Python",
			badge: "language",
			image: Python,
			important: true,
			caseKey: "python",
		},
		{
			name: "Golang",
			badge: "language",
			image: Go,
			important: true,
			caseKey: "golang",
		},
		{
			name: "NestJS",
			badge: "framework",
			image: Nest,
			important: true,
			caseKey: "nestjs",
		},
		{
			name: "Next.js",
			badge: "framework",
			image: Next,
			important: true,
			caseKey: "nextjs",
		},
		{
			name: "TypeScript",
			badge: "language",
			image: Typescript,
			important: true,
			caseKey: "typescript",
		},
		{
			name: "React",
			badge: "framework",
			image: React,
			important: true,
			caseKey: "react",
		},
		{
			name: "Laravel",
			badge: "framework",
			image: Laravel,
			caseKey: "laravel",
		},
		{
			name: "MySQL",
			badge: "tool",
			image: Mysql,
			caseKey: "mysql",
		},
		{
			name: ".NET",
			badge: "framework",
			image: Dotnet,
			caseKey: "dotnet",
		},
		{
			name: "Vue.js",
			badge: "framework",
			image: Vue,
			caseKey: "vue",
		},
	];

	return { techs };
};
