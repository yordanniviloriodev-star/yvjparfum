using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace YvjParfum.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class CatalogoReal : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Perfumes_Name_BrandId_SizeMl",
                table: "Perfumes");

            migrationBuilder.AlterColumn<int>(
                name: "SizeMl",
                table: "Perfumes",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<string>(
                name: "Accords",
                table: "Perfumes",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "[]");

            migrationBuilder.AddColumn<string>(
                name: "Format",
                table: "Perfumes",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsFeatured",
                table: "Perfumes",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "IX_Perfumes_Name_BrandId_SizeMl",
                table: "Perfumes",
                columns: new[] { "Name", "BrandId", "SizeMl" },
                unique: true,
                filter: "[SizeMl] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Perfumes_Name_BrandId_SizeMl",
                table: "Perfumes");

            migrationBuilder.DropColumn(
                name: "Accords",
                table: "Perfumes");

            migrationBuilder.DropColumn(
                name: "Format",
                table: "Perfumes");

            migrationBuilder.DropColumn(
                name: "IsFeatured",
                table: "Perfumes");

            migrationBuilder.AlterColumn<int>(
                name: "SizeMl",
                table: "Perfumes",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Perfumes_Name_BrandId_SizeMl",
                table: "Perfumes",
                columns: new[] { "Name", "BrandId", "SizeMl" },
                unique: true);
        }
    }
}
