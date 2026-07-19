import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./store";

/**
 * Typed version of useDispatch — use this instead of plain useDispatch
 * so thunk return types are inferred correctly.
 */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/**
 * Typed version of useSelector — use this instead of plain useSelector
 * so the state type doesn't need to be annotated at every call site.
 */
export const useAppSelector = useSelector.withTypes<RootState>();
