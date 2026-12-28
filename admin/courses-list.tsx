import React, { useState } from "react";
import {
    Box,
    Button,
    H3,
    Input,
    Label,
    Text,
    FormGroup,
    Pagination,
} from "@adminjs/design-system";
import { ActionProps, RecordsTable, useRecords, flat } from "adminjs";
import { useLocation, useNavigate } from "react-router-dom";
import { ViewCourse, Category } from "../config/types.js";

interface Props {
    meta: any;
    records: any;
}

const CourseList: React.FC<ActionProps> = ({ resource }) => {
    console.log("resource: ", resource);
    const { records, loading, page, perPage, total, direction, sortBy } =
        useRecords(resource.id);
    console.log(
        "records: ",
        records.map((record, idx) => flat.unflatten(record).params),
    );
    console.log("loading: ", loading);
    console.log("page: ", page);
    console.log("perPage: ", perPage);
    console.log("total: ", total);
    console.log("direction: ", direction);
    console.log("sortBy: ", sortBy);

    const location = useLocation();
    const navigate = useNavigate();

    // Пагинация: обновляем query-параметр page в URL
    const handlePaginationChange = (pageNumber: number): void => {
        const search = new URLSearchParams(location.search);
        search.set("page", pageNumber.toString());
        navigate({ search: search.toString() });
    };
};

export default CourseList;
