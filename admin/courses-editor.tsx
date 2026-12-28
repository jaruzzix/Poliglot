import React, { useState } from "react";
import {
    Box,
    Button,
    H3,
    Input,
    Label,
    Text,
    FormGroup,
} from "@adminjs/design-system";
import { flat } from "adminjs";
import { ViewCourse, Category } from "../config/types.js";

interface Props {
    record: ViewCourse;
    property: any;
    onChange: (propertyPath: string, value: any) => void;
}

const CoursesEditor: React.FC<Props> = ({ record, property, onChange }) => {
    const unflatten: ViewCourse = flat.unflatten(record).params;
    console.log("property: ", property);
    console.log("record: ", record);
    const { categories } = unflatten;
    return (
        <Box>
            {categories && categories.length > 0 && (
                <Label>
                    categories:{" "}
                    {categories.map((subCategory, idx) => (
                        <CategoryItem
                            key={`${subCategory.name}-${idx}`}
                            category={subCategory}
                        />
                    ))}
                </Label>
            )}
        </Box>
    );
};

const CategoryItem: React.FC<{ category: Category }> = ({ category }) => {
    const { name, description, price, discount, background, categories } =
        category;
    return (
        <Box>
            <Label>name: {name}</Label>
            {description && description.length > 0 && (
                <Label>
                    description:{" "}
                    <ul>
                        {description.map((desc, idx) => (
                            <li key={idx}>{desc}</li>
                        ))}
                    </ul>
                </Label>
            )}

            {categories && categories.length > 0 && (
                <Label>
                    categories:{" "}
                    {categories.map((subCategory, idx) => (
                        <CategoryItem
                            key={`${subCategory.name}-${idx}`}
                            category={subCategory}
                        />
                    ))}
                </Label>
            )}

            {price && <Label>price: {price}</Label>}

            {discount && <Label>discount: {discount}</Label>}
        </Box>
    );
};

export default CoursesEditor;
