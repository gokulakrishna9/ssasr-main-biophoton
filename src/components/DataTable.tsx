import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface DataTableProps extends WithSx {
  columns: string[];
  rows: string[][];
  /** When false, no Card surface and no outer margin, for use inside a ContentCard. Default true. */
  framed?: boolean;
}

const headCellSx = {
  border: 1,
  borderColor: 'divider',
} as const;

const bodyCellSx = {
  color: 'text.primary',
  fontSize: '0.9375rem',
} as const;

export default function DataTable({ columns, rows, framed = true, sx }: DataTableProps) {
  return (
    <TableContainer
      component={framed ? Card : 'div'}
      sx={mergeSx(framed ? { my: 2, overflowX: 'auto' } : { overflowX: 'auto' }, sx)}
    >
      <Table sx={{ '& .MuiTableCell-root': { py: 1.25 } }}>
        <TableHead>
          <TableRow>
            {(columns ?? []).map((c, i) => (
              <TableCell key={i} component="th" scope="col" sx={headCellSx}>
                {c}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {(rows ?? []).map((row, r) => (
            <TableRow key={r}>
              {row.map((cell, c) => (
                <TableCell key={c} sx={bodyCellSx}>{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
