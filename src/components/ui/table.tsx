import * as React from "react";

const Table = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableElement>) => (
  <table
    className={`w-full text-left text-sm min-w-full ${className ?? ""}`}
    {...props}
  />
);

const TableHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={`bg-orange-600 text-white ${className ?? ""}`} {...props} />
);

const TableBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody
    className={`divide-y divide-orange-100 ${className ?? ""}`}
    {...props}
  />
);

const TableRow = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={`border-t border-orange-100 hover:bg-amber-50/40 ${
      className ?? ""
    }`}
    {...props}
  />
);

const TableHead = ({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={`px-3 py-3 font-bold uppercase tracking-wider ${
      className ?? ""
    }`}
    {...props}
  />
);

const TableCell = ({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={`px-3 py-3 align-middle ${className ?? ""}`} {...props} />
);

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
